"""Shared setup for the end-to-end suite.

These tests run against PRODUCTION (Vercel frontend + Render backend), so
every test here must be read-only: no incident submissions, edits or deletes.

Credentials are never stored in the repo. Set them in your shell:

    export CIVICLENS_TEST_EMAIL=dispatcher        # the app logs in by USERNAME
    export CIVICLENS_TEST_PASSWORD=...

Tests that need them are skipped with a message when they are missing.
"""

import os
import time
import urllib.error
import urllib.request

import pytest
from playwright.sync_api import Page, expect

FRONTEND_URL = os.environ.get(
    "CIVICLENS_BASE_URL", "https://civiclens-dispatch.vercel.app"
).rstrip("/")
BACKEND_URL = os.environ.get(
    "CIVICLENS_BACKEND_URL", "https://civiclens-backend-d231.onrender.com"
).rstrip("/")

# Render's free tier can take 30-60s to answer the first request after idling.
# The wake-up fixture absorbs most of that, but the backend can still be slow
# for a while afterwards, so assertions get a generous retry window.
expect.set_options(timeout=30_000)

WAKE_DEADLINE_SECONDS = 120


@pytest.fixture(scope="session", autouse=True)
def wake_backend():
    """Ping /health until Render's sleeping backend answers, once per session.

    Without this, the first test to touch the API pays the cold-start cost
    and can time out, a failure that has nothing to do with the code.
    """
    deadline = time.monotonic() + WAKE_DEADLINE_SECONDS
    last_error = None
    while time.monotonic() < deadline:
        try:
            with urllib.request.urlopen(f"{BACKEND_URL}/health", timeout=30) as resp:
                if resp.status == 200:
                    return
                last_error = f"HTTP {resp.status}"
        except (urllib.error.URLError, TimeoutError, ConnectionError) as exc:
            last_error = repr(exc)
        time.sleep(3)
    pytest.fail(
        f"Backend {BACKEND_URL}/health did not respond within "
        f"{WAKE_DEADLINE_SECONDS}s (last error: {last_error})",
        pytrace=False,
    )


@pytest.fixture(scope="session")
def browser_context_args(browser_context_args):
    """Let tests call page.goto("/") instead of repeating the full URL."""
    return {**browser_context_args, "base_url": FRONTEND_URL}


@pytest.fixture
def credentials():
    username = os.environ.get("CIVICLENS_TEST_EMAIL")
    password = os.environ.get("CIVICLENS_TEST_PASSWORD")
    if not username or not password:
        pytest.skip(
            "Login tests need CIVICLENS_TEST_EMAIL (the dispatcher username) "
            "and CIVICLENS_TEST_PASSWORD set in the environment"
        )
    return username, password


def log_in(page: Page, username: str, password: str) -> None:
    """Fill the real login form the way a person would and submit it."""
    page.goto("/")
    page.get_by_label("Username", exact=True).fill(username)
    page.get_by_label("Password", exact=True).fill(password)
    page.get_by_role("button", name="Sign in", exact=True).click()


@pytest.fixture
def logged_in_page(page: Page, credentials) -> Page:
    username, password = credentials
    log_in(page, username, password)
    # Only the console renders a Sign out control, so this confirms the login.
    expect(page.get_by_role("button", name="Sign out")).to_be_visible()
    return page
