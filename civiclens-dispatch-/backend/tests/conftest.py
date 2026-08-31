"""Test setup and isolation.

Two things happen here before anything else, in this order, and the order is
the point:

  1. Refuse to run against a real database. The app's own .env points at
     production Neon, and the suite this replaced opened every test with an
     unfiltered `DELETE FROM incidents`. One misplaced `pytest` was all that
     stood between a developer and an empty incidents table.

  2. Point the app at a throwaway SQLite file, before a single app module is
     imported, so settings, engine and the Database object are all built
     against it rather than against whatever the environment was holding.
"""

import os
import sys
import tempfile
from pathlib import Path

import pytest


# ──────────────────────────────────────────────────────────────────────
# 1. GUARD — runs at import, which is collection time, before app imports
# ──────────────────────────────────────────────────────────────────────

def _inherited_database_url():
    """What DATABASE_URL would resolve to for the app, without importing it."""
    from_env = os.environ.get("DATABASE_URL")
    if from_env:
        return from_env

    # Not in the environment, so the app would take it from .env.
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).resolve().parent.parent / ".env")
    return os.environ.get("DATABASE_URL")


_inherited = _inherited_database_url()

if _inherited and not _inherited.startswith("sqlite"):
    # Redact credentials — this message lands in terminals and CI logs.
    _where = _inherited.split("@")[-1].split("/")[0] if "@" in _inherited else _inherited[:40]
    # UsageError rather than pytest.exit(): raised during conftest import, exit()
    # is reported as an ImportError, which misdescribes a deliberate refusal.
    # This prints as a plain ERROR and still leaves a non-zero exit for CI.
    raise pytest.UsageError(
        "\n"
        "  Refusing to run the test suite against a non-SQLite database.\n"
        f"  DATABASE_URL resolves to: {_where}\n\n"
        "  These tests create, mutate and delete rows. Against a real database\n"
        "  that is destructive, and the suite this replaced did exactly that.\n\n"
        "  Run with an explicit SQLite URL, for example:\n"
        "      DATABASE_URL='sqlite+aiosqlite:///./test.db' pytest\n"
        "  (the value is only a token - the suite substitutes its own temp file)\n"
    )


# ──────────────────────────────────────────────────────────────────────
# 2. ISOLATED DATABASE — a temp file, not :memory:
# ──────────────────────────────────────────────────────────────────────

# `databases` opens more than one connection, and each connection to
# sqlite:///:memory: gets its own private, empty database. A file is shared.
_TMP_DIR = tempfile.mkdtemp(prefix="civiclens-tests-")
TEST_DB_PATH = Path(_TMP_DIR) / "test.db"
TEST_DB_URL = f"sqlite+aiosqlite:///{TEST_DB_PATH}"

# Set before importing the app so settings, engine and Database are all built
# from it. load_dotenv() does not override an existing variable, so this wins.
os.environ["DATABASE_URL"] = TEST_DB_URL

from databases import Database  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

import app.main  # noqa: E402,F401  - pulls in every route and service module
from app.db.database import metadata, engine  # noqa: E402
from app.main import app as fastapi_app  # noqa: E402

# Fetched from sys.modules rather than `import app.db.database as ...`:
# app/db/__init__.py does `from app.db.database import database`, so the
# attribute `app.db.database` resolves to that Database object and shadows the
# submodule of the same name.
db_module = sys.modules["app.db.database"]


# The app builds its Database with min_size/max_size, asyncpg pool options that
# aiosqlite rejects outright — that TypeError is why the previous suite's
# database tests could not run anywhere except production.
test_database = Database(TEST_DB_URL)


def _rebind_database(replacement):
    """Point every module that imported `database` at the test database.

    Ten modules do `from app.db.database import database`, which binds the
    object rather than the name — reassigning it in one place would leave the
    other nine holding the original. Rather than hardcode that list and have it
    rot the next time a module is added, this finds every binding that
    currently points at the real object.
    """
    original = db_module.database
    rebound = []

    for name, module in list(sys.modules.items()):
        if not (name == "app" or name.startswith("app.")):
            continue
        if getattr(module, "database", None) is original:
            module.database = replacement
            rebound.append(name)

    db_module.database = replacement
    return rebound


REBOUND_MODULES = _rebind_database(test_database)

# The schema, on the temp file. app.main already ran create_all on import; this
# is explicit so the suite does not depend on that side effect.
metadata.create_all(engine)


# ──────────────────────────────────────────────────────────────────────
# FIXTURES
# ──────────────────────────────────────────────────────────────────────

@pytest.fixture(autouse=True)
def clean_database():
    """Empty every table before each test.

    Deliberately synchronous, using the sync engine rather than the async
    `database` object: the async one is bound to whichever event loop connected
    it, and TestClient runs the app in its own. Truncating out of band avoids
    that entanglement completely.
    """
    with engine.begin() as connection:
        for table in reversed(metadata.sorted_tables):
            connection.execute(table.delete())
    yield


@pytest.fixture(autouse=True)
def no_ai_pipeline(monkeypatch):
    """Stub the background AI pipeline.

    POST /incidents schedules process_incident, which calls Hugging Face and
    then writes AI fields back to the row. These tests are about the create
    path and what persists; they should not need a network, and should not
    race a background write that rewrites the row mid-assertion.
    """
    async def _noop(*_args, **_kwargs):
        return None

    monkeypatch.setattr("app.routes.incidents.process_incident", _noop)


# Every /incidents route sits behind a router-level Depends(get_current_user),
# and DELETE additionally behind require_role("admin"). Overriding the one
# dependency satisfies both, since the role check resolves through it.
TEST_USER = {"username": "test-dispatcher", "role": "admin"}


@pytest.fixture
def client():
    """An authenticated TestClient with the app's lifespan actually running.

    The context manager matters: it is what fires the startup event, and
    therefore what connects the database. Constructing TestClient bare — as the
    previous suite did — leaves the app unconnected and every query fails.

    Auth is stubbed rather than exercised so these tests describe incident
    behaviour instead of re-testing login on every case. That the routes are
    guarded at all is covered separately, by anonymous_client.
    """
    from app.auth import get_current_user

    fastapi_app.dependency_overrides[get_current_user] = lambda: TEST_USER
    try:
        with TestClient(fastapi_app) as test_client:
            yield test_client
    finally:
        fastapi_app.dependency_overrides.clear()


@pytest.fixture
def anonymous_client():
    """A client with no auth override, for asserting that routes are guarded."""
    with TestClient(fastapi_app) as test_client:
        yield test_client


@pytest.fixture
async def db():
    """A connected Database for tests that call service code directly.

    Its own instance rather than the shared one, because it lives in the test's
    event loop while the client fixture's lives in the client's.
    """
    connection = Database(TEST_DB_URL)
    await connection.connect()
    yield connection
    await connection.disconnect()
