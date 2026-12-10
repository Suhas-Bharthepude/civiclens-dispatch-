"""The incident simulator.

The pruning behaviour is the part worth guarding: it deletes rows, and the only
thing standing between it and a real incident is a filter on `source`.
"""

import asyncio
from datetime import datetime, timedelta

import pytest
from sqlalchemy import func, select

import app.services.simulator as simulator
from app.db.models import incidents
from app.services.websocket_manager import ConnectionManager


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


# ──────────────────────────────────────────────────────────────────────
# The cap must hold when the last viewer leaves in the middle of a step
# ──────────────────────────────────────────────────────────────────────
#
# Leaving fires stop(), which cancels the simulator task. If that cancel lands
# between the insert and the prune, the prune never runs and the backlog grows
# without bound. Production only ever saw it this way: the simulator started
# and stopped within a second, over and over, and never once logged "Pruned".

class LiveViewer:
    def __init__(self):
        self.received = []

    async def accept(self):
        pass

    async def send_json(self, message):
        self.received.append(message)


class DeadViewer(LiveViewer):
    """A socket whose browser is gone: noticed only when a send fails."""

    async def send_json(self, message):
        raise RuntimeError("socket is dead")


class PauseAfterFirstInsert:
    """Pass-through Database that, after the first INSERT, signals `inserted`
    and holds the step until `resume` is set."""

    def __init__(self, db, inserted, resume):
        self._db, self._inserted, self._resume = db, inserted, resume
        self._fired = False

    def __getattr__(self, name):
        return getattr(self._db, name)

    async def execute(self, query, values=None):
        result = await self._db.execute(query, values)
        if query.is_insert and not self._fired:
            self._fired = True
            self._inserted.set()
            await self._resume.wait()
        return result


@pytest.fixture
def lifecycle(sim_db, monkeypatch):
    """A real ConnectionManager wired to the real start/stop, as main.py does.

    One seed incident and a long idle delay, so each test drives exactly one step.
    """
    manager = ConnectionManager()
    manager.set_lifecycle(on_first_connect=simulator.start, on_last_disconnect=simulator.stop)
    monkeypatch.setattr(simulator, "ws_manager", manager)
    monkeypatch.setattr(simulator, "SEED_BURST", (1, 1))
    monkeypatch.setattr(simulator, "MIN_DELAY_SECONDS", 3600)
    monkeypatch.setattr(simulator, "MAX_DELAY_SECONDS", 3600)
    yield manager
    simulator.stop()  # never leak a running loop into the next test


async def seed_backlog(db):
    """MAX_SIMULATED + 10 old simulated rows, so a prune has work to do."""
    base = datetime(2026, 1, 1)
    for i in range(simulator.MAX_SIMULATED + 10):
        await insert(db, description=f"backlog {i}", created_at=base + timedelta(minutes=i))


async def assert_stopped_at_cap(db, task):
    done, _ = await asyncio.wait({task}, timeout=5)
    assert task in done, "simulator task orphaned: still running after its last viewer left"
    assert task.cancelled()
    assert not simulator.is_running()

    others = [t for t in asyncio.all_tasks() if t is not asyncio.current_task() and not t.done()]
    assert not others, f"tasks left running: {others}"

    counts = await counts_by_source(db)
    assert counts["simulated"] == simulator.MAX_SIMULATED, "prune skipped: the cap was not enforced"

    newest = await db.fetch_val(
        select(incidents.c.description)
        .order_by(incidents.c.created_at.desc(), incidents.c.id.desc())
    )
    assert not newest.startswith("backlog"), "the new incident was pruned instead of the oldest"


async def test_cap_holds_when_the_last_viewer_is_found_dead_mid_broadcast(lifecycle, sim_db):
    """broadcast() finds the dead socket and disconnects it, so stop() fires
    from inside the simulator's own step, after the insert and before the prune."""
    await seed_backlog(sim_db)

    await lifecycle.connect(DeadViewer())
    task = simulator._task

    await assert_stopped_at_cap(sim_db, task)


async def test_cap_holds_when_the_last_viewer_closes_cleanly_mid_step(lifecycle, sim_db, monkeypatch):
    """The WebSocket route's task disconnects the viewer right after the insert,
    so stop() cancels the simulator from outside while its step is in flight."""
    await seed_backlog(sim_db)
    inserted, closed = asyncio.Event(), asyncio.Event()
    monkeypatch.setattr(simulator, "database", PauseAfterFirstInsert(sim_db, inserted, closed))
    viewer = LiveViewer()

    async def ws_route_close():
        await inserted.wait()
        lifecycle.disconnect(viewer)  # the WebSocketDisconnect path in ws_routes
        closed.set()

    route = asyncio.create_task(ws_route_close())
    await lifecycle.connect(viewer)
    task = simulator._task
    await route

    await assert_stopped_at_cap(sim_db, task)
