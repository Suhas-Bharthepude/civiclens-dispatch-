# backend/app/services/simulator.py
#
# Generates simulated incidents while at least one dispatcher is watching.
#
# Runs as a single asyncio task started when the WebSocket connection count
# goes 0 -> 1 and cancelled when it goes back to 0, so nothing is generated
# for an empty room. Wiring lives in main.py; see websocket_manager.set_lifecycle.

import asyncio
import logging
import random

from sqlalchemy import func

from app.db.database import database
from app.db.models import incidents
from app.services.place_catalog import PLACES
from app.services.simulator_templates import TEMPLATES, FALLBACK_TYPE
from app.services.websocket_manager import manager as ws_manager

logger = logging.getLogger(__name__)

# Real reports never carry this source, which is what makes simulated rows
# safely identifiable — and therefore safely deletable.
SIMULATED_SOURCE = "simulated"

MAX_SIMULATED = 40
SEED_BURST = (2, 3)
MIN_DELAY_SECONDS = 25
MAX_DELAY_SECONDS = 75

_task: asyncio.Task | None = None

# Tasks that stop() has cancelled but that are still finishing a shielded step.
# stop() forgets _task immediately, so without this nothing could wait for them.
_stopping: set[asyncio.Task] = set()


def start() -> None:
    """Start the simulator if it is not already running.

    The guard is what prevents a second loop: connect() fires this on every
    0 -> 1 transition, and a reconnect storm can produce several of those in
    quick succession. asyncio runs this on one thread, so checking and
    assigning cannot interleave and no lock is needed.
    """
    global _task
    if _task is not None and not _task.done():
        return

    _task = asyncio.create_task(_run(), name="incident-simulator")
    logger.info("Incident simulator started")


def stop() -> None:
    """Cancel the simulator. Safe to call when it is not running."""
    global _task
    if _task is not None and not _task.done():
        _task.cancel()
        _stopping.add(_task)
        _task.add_done_callback(_stopping.discard)
        logger.info("Incident simulator stopped")
    _task = None


async def wait_stopped(timeout: float) -> bool:
    """Wait for stopped simulator tasks to finish their in-flight step.

    For shutdown, so the database is not closed under a step that is still
    pruning. Returns False if any were still running when the timeout expired.
    """
    if not _stopping:
        return True
    _, pending = await asyncio.wait(set(_stopping), timeout=timeout)
    return not pending


def is_running() -> bool:
    return _task is not None and not _task.done()


async def _run() -> None:
    try:
        # Seed a short burst so a dispatcher arriving at an empty map sees
        # something immediately rather than waiting out the first delay.
        for _ in range(random.randint(*SEED_BURST)):
            await _step()
            await asyncio.sleep(random.uniform(0.4, 1.5))

        while True:
            await asyncio.sleep(random.uniform(MIN_DELAY_SECONDS, MAX_DELAY_SECONDS))
            await _step()

    except asyncio.CancelledError:
        # Normal shutdown when the last dispatcher disconnects.
        raise


async def _step() -> None:
    """Run one _create_incident to completion, even if the simulator is cancelled.

    The last viewer can leave in the middle of a step, and stop() then cancels
    this task between the insert and the prune. Leaving can happen inside the
    step itself (a dead socket found by its own broadcast) or in another task
    (a clean close in the WebSocket route). Either way, an unshielded cancel
    skips _prune and the MAX_SIMULATED cap is never enforced.

    The step runs as a child task behind shield(), so a cancel interrupts only
    the wait. The child still finishes insert -> broadcast -> prune, and the
    cancellation is re-raised once it has.
    """
    child = asyncio.ensure_future(_create_incident())
    try:
        await asyncio.shield(child)
    except asyncio.CancelledError:
        await child  # finish insert -> broadcast -> prune
        raise


async def _create_incident() -> None:
    """Create one simulated incident, broadcast it, and prune the backlog.

    Failures are logged and swallowed: one bad insert must not kill the loop
    and leave the map frozen for the rest of the session.
    """
    # Belt and braces against a cancellation that has not landed yet — nothing
    # should be generated for an empty room.
    if ws_manager.count == 0:
        return

    try:
        place = random.choice(PLACES)
        incident_type = random.choice(place["types"]) if place.get("types") else FALLBACK_TYPE
        template, severity, risk_score = random.choice(
            TEMPLATES.get(incident_type, TEMPLATES[FALLBACK_TYPE])
        )

        new_id = await database.execute(
            incidents.insert().values(
                source=SIMULATED_SOURCE,
                description=template.format(place=place["name"]),
                location=place["name"],
                map_x=place["x"],
                map_y=place["y"],
                # Pre-classified: these skip the AI pipeline, so nothing else
                # would ever fill these in.
                incident_type=incident_type,
                severity=severity,
                risk_score=risk_score,
                # Server-side, matching the real create path in
                # routes/incidents.py. A Python datetime.now(timezone.utc) is
                # offset-aware, and the column is a naive DateTime, so asyncpg
                # rejects it — letting Postgres stamp the row sidesteps the
                # mismatch entirely.
                created_at=func.now(),
                status="pending",
            )
        )

        row = await database.fetch_one(
            incidents.select().where(incidents.c.id == new_id)
        )
        if row is None:
            return

        # Same event the real create path emits, so the map and list update
        # with no frontend changes.
        await ws_manager.broadcast({"event": "incident_created", "incident": dict(row)})

        await _prune()

    except asyncio.CancelledError:
        raise
    except Exception:
        logger.exception("Simulated incident could not be created")


async def _prune() -> None:
    """Keep at most MAX_SIMULATED simulated incidents, oldest deleted first.

    Both the selection and the delete filter on source, so even a wrong id in
    the list could not reach a real incident. Ordering by created_at then id
    keeps it deterministic when several rows share a timestamp.
    """
    stale = await database.fetch_all(
        incidents.select()
        .with_only_columns(incidents.c.id)
        .where(incidents.c.source == SIMULATED_SOURCE)
        .order_by(incidents.c.created_at.desc(), incidents.c.id.desc())
        .offset(MAX_SIMULATED)
    )

    stale_ids = [row["id"] for row in stale]
    if not stale_ids:
        return

    await database.execute(
        incidents.delete().where(
            incidents.c.id.in_(stale_ids),
            incidents.c.source == SIMULATED_SOURCE,
        )
    )
    logger.info("Pruned %d simulated incidents", len(stale_ids))
