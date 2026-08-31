"""The incident simulator.

The pruning behaviour is the part worth guarding: it deletes rows, and the only
thing standing between it and a real incident is a filter on `source`.
"""

from datetime import datetime, timedelta

import pytest
from sqlalchemy import func, select

import app.services.simulator as simulator
from app.db.models import incidents


@pytest.fixture
def sim_db(db, monkeypatch):
    """Point the simulator at a Database live in this test's event loop."""
    monkeypatch.setattr(simulator, "database", db)
    return db


async def counts_by_source(db):
    rows = await db.fetch_all(
        select(incidents.c.source, func.count().label("n")).group_by(incidents.c.source)
    )
    return {row["source"]: row["n"] for row in rows}


async def insert(db, **overrides):
    values = {
        "source": "simulated", "description": "d", "location": "X",
        "status": "pending", "created_at": datetime(2026, 1, 1),
    }
    values.update(overrides)
    return await db.execute(incidents.insert().values(**values))


async def test_prune_never_deletes_a_real_incident(sim_db):
    """The real rows are deliberately the oldest in the table: an ordering-only
    prune would take them first."""
    base = datetime(2026, 1, 1)
    await insert(sim_db, source="citizen", description="real citizen report",
                 created_at=base - timedelta(days=10))
    await insert(sim_db, source="dispatcher", description="real dispatcher report",
                 created_at=base - timedelta(days=9))

    over = simulator.MAX_SIMULATED + 5
    for i in range(over):
        await insert(sim_db, description=f"sim {i}",
                     created_at=base + timedelta(minutes=i))

    before = await counts_by_source(sim_db)
    assert before["simulated"] == over

    await simulator._prune()

    after = await counts_by_source(sim_db)
    assert after["simulated"] == simulator.MAX_SIMULATED
    assert after["citizen"] == 1, "a real incident was deleted"
    assert after["dispatcher"] == 1, "a real incident was deleted"


async def test_prune_removes_the_oldest_simulated_first(sim_db):
    base = datetime(2026, 1, 1)
    over = simulator.MAX_SIMULATED + 3
    for i in range(over):
        await insert(sim_db, description=f"sim {i:03d}",
                     created_at=base + timedelta(minutes=i))

    await simulator._prune()

    remaining = await sim_db.fetch_all(
        select(incidents.c.description)
        .where(incidents.c.source == "simulated")
        .order_by(incidents.c.created_at)
    )
    kept = [row["description"] for row in remaining]
    assert len(kept) == simulator.MAX_SIMULATED
    # The three oldest went; the newest survived.
    assert kept[0] == "sim 003"
    assert kept[-1] == f"sim {over - 1:03d}"


async def test_prune_is_a_noop_below_the_cap(sim_db):
    for i in range(5):
        await insert(sim_db, description=f"sim {i}")

    await simulator._prune()

    counts = await counts_by_source(sim_db)
    assert counts["simulated"] == 5


async def test_simulated_incidents_are_pre_classified(sim_db, monkeypatch):
    """Simulated incidents skip the AI pipeline, so severity and risk_score
    have to arrive with them — nothing downstream will fill them in."""
    sent = {}

    class FakeManager:
        count = 1

        async def broadcast(self, message):
            sent.update(message)

    monkeypatch.setattr(simulator, "ws_manager", FakeManager())

    await simulator._create_incident()

    row = await sim_db.fetch_one(select(incidents))
    assert row["source"] == "simulated"
    assert row["severity"] in {"low", "medium", "high", "critical"}
    assert isinstance(row["risk_score"], float)
    assert row["incident_type"] is not None
    assert row["map_x"] is not None and row["map_y"] is not None
    assert row["created_at"] is not None

    assert sent["event"] == "incident_created"
    assert sent["incident"]["source"] == "simulated"


async def test_simulator_creates_nothing_with_nobody_connected(sim_db, monkeypatch):
    """The task is cancelled on the last disconnect, but a cancellation in
    flight should not leave one last incident behind."""
    class EmptyRoom:
        count = 0

        async def broadcast(self, message):
            raise AssertionError("broadcast with no listeners")

    monkeypatch.setattr(simulator, "ws_manager", EmptyRoom())

    await simulator._create_incident()

    total = await sim_db.fetch_val(select(func.count()).select_from(incidents))
    assert total == 0
