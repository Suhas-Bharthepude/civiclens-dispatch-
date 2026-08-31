"""Incident creation, reads and aggregates.

Every case here corresponds to something that has actually broken in this
project, or to a boundary worth holding: coordinates silently dropped on
insert, a client able to set server-owned fields, a timestamp default that
asyncpg rejected, and a stats query that failed on the move to Neon.
"""

import pytest
from sqlalchemy import select

from app.db.database import engine
from app.db.models import incidents


def seed(**overrides):
    """Insert a row directly, bypassing the API.

    Used where a test needs a known starting state rather than to exercise the
    create path. Synchronous on purpose — see the note on clean_database.
    """
    values = {
        "source": "citizen",
        "description": "Seeded incident",
        "location": "Ashgrove Stadium",
        "severity": "low",
        "incident_type": "other",
        "status": "pending",
    }
    values.update(overrides)
    with engine.begin() as connection:
        result = connection.execute(incidents.insert().values(**values))
        return result.inserted_primary_key[0]


def read(incident_id):
    with engine.begin() as connection:
        return connection.execute(
            select(incidents).where(incidents.c.id == incident_id)
        ).mappings().one()


# ──────────────────────────────────────────────────────────────────────
# Creating incidents
# ──────────────────────────────────────────────────────────────────────

def test_create_persists_map_coordinates(client):
    """The silent-drop bug: the API accepted and validated map_x/map_y, then
    the INSERT — which listed its columns by hand — omitted them, so they were
    stored as NULL and the map showed nothing."""
    response = client.post("/incidents", json={
        "source": "citizen",
        "description": "Crowd surge reported near the south gate",
        "location": "Ashgrove Stadium",
        "map_x": 960,
        "map_y": 260,
    })
    assert response.status_code == 201

    body = response.json()
    assert body["map_x"] == 960
    assert body["map_y"] == 260

    # And in the row itself, not just the response.
    stored = read(body["id"])
    assert (stored["map_x"], stored["map_y"]) == (960, 260)


def test_create_ignores_server_owned_fields(client):
    """The privilege boundary the INSERT refactor rests on.

    create_incident splats IncidentCreate.model_dump() straight into the
    statement, which is only safe while that model refuses to carry anything
    the client should not set. If it ever grows an `extra: allow`, this fails.
    """
    response = client.post("/incidents", json={
        "source": "citizen",
        "description": "A report that tries to set fields it does not own",
        "location": "Ashgrove Stadium",
        "map_x": 100,
        "map_y": 200,
        # None of the below may survive.
        "id": 999999,
        "status": "resolved",
        "created_at": "1999-01-01T00:00:00Z",
        "severity": "critical",
        "risk_score": 1.0,
        "incident_type": "fire",
        "summary": "injected",
        "transcript": "injected",
        "audio_path": "/evil",
    })
    assert response.status_code == 201

    stored = read(response.json()["id"])
    assert stored["id"] != 999999
    assert stored["status"] == "pending"
    assert stored["created_at"].year != 1999
    assert stored["severity"] is None
    assert stored["risk_score"] is None
    assert stored["incident_type"] is None
    assert stored["summary"] is None
    assert stored["transcript"] is None
    assert stored["audio_path"] is None

    # The fields the client is allowed to set did land.
    assert stored["description"].startswith("A report that tries")
    assert (stored["map_x"], stored["map_y"]) == (100, 200)


def test_created_at_default_is_a_sql_expression():
    """Guards the bug directly, because a round-trip cannot.

    The failure — asyncpg refusing an offset-aware datetime for a naive column
    — only appears on Postgres; SQLite accepts either, so a test that inserts a
    row and inspects it passes even with the bug present. What can be checked
    anywhere is the shape of the default itself: func.now() is a SQL clause the
    database evaluates, a Python callable is the thing that broke.
    """
    default = incidents.c.created_at.default
    assert default is not None, "omitting created_at must still stamp the row"
    assert default.is_clause_element, (
        "created_at default must be SQL (func.now()), not a Python datetime — "
        "an offset-aware value is rejected by asyncpg for this naive column"
    )


def test_created_at_is_stamped_when_omitted(client):
    """The column is naive, and the old default produced an offset-aware
    datetime that asyncpg refused. Nothing sends created_at, so the default is
    the only thing standing between a create and a 500."""
    response = client.post("/incidents", json={
        "source": "citizen",
        "description": "No timestamp supplied by the caller",
        "location": "Ashgrove Stadium",
    })
    assert response.status_code == 201

    stored = read(response.json()["id"])
    assert stored["created_at"] is not None
    assert stored["created_at"].tzinfo is None, "naive column must hold a naive value"


def test_create_without_map_coordinates_is_allowed(client):
    """Coordinates are optional — a report can be filed without pinning it."""
    response = client.post("/incidents", json={
        "source": "citizen",
        "description": "Filed without choosing a place on the map",
        "location": "Somewhere unlisted",
    })
    assert response.status_code == 201
    assert response.json()["map_x"] is None
    assert response.json()["map_y"] is None


# ──────────────────────────────────────────────────────────────────────
# Validation
# ──────────────────────────────────────────────────────────────────────

def test_create_missing_required_field_is_rejected(client):
    response = client.post("/incidents", json={"source": "citizen"})
    assert response.status_code == 422


def test_get_nonexistent_incident_is_404(client):
    assert client.get("/incidents/99999").status_code == 404


# ──────────────────────────────────────────────────────────────────────
# Reads and aggregates
# ──────────────────────────────────────────────────────────────────────

def test_list_returns_seeded_incidents(client):
    seed(description="One", severity="high")
    seed(description="Two", severity="low")

    response = client.get("/incidents")
    assert response.status_code == 200

    body = response.json()
    assert len(body) == 2
    assert {row["description"] for row in body} == {"One", "Two"}


def test_stats_counts_by_severity_and_type(client):
    """The query that broke on Neon: its CASE arms passed an untyped `1` as a
    bind parameter, which the server resolved as text and the driver then
    rejected. A 200 with correct numbers is the regression test."""
    for severity in ("critical", "critical", "high", "medium", "low"):
        seed(severity=severity, incident_type="fire")
    seed(severity="low", incident_type="medical", summary="processed")

    response = client.get("/incidents/stats")
    assert response.status_code == 200

    body = response.json()
    assert body["total"] == 6
    assert body["by_severity"]["critical"] == 2
    assert body["by_severity"]["high"] == 1
    assert body["by_severity"]["medium"] == 1
    assert body["by_severity"]["low"] == 2
    assert body["by_type"]["fire"] == 5
    assert body["by_type"]["medical"] == 1
    assert body["ai_processed_count"] == 1


def test_stats_on_an_empty_table(client):
    """Aggregates over nothing must still be a 200 with zeroes, not a crash."""
    response = client.get("/incidents/stats")
    assert response.status_code == 200
    assert response.json()["total"] == 0


# ──────────────────────────────────────────────────────────────────────
# Auth boundary
# ──────────────────────────────────────────────────────────────────────

def test_incident_routes_require_authentication(anonymous_client):
    """The other tests here stub auth out, so this is the one place that
    confirms the guard exists at all."""
    assert anonymous_client.get("/incidents").status_code == 401
    assert anonymous_client.get("/incidents/stats").status_code == 401
    assert anonymous_client.post("/incidents", json={
        "source": "citizen", "description": "x" * 20, "location": "y",
    }).status_code == 401
