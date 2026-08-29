# backend/app/services/websocket_manager.py
# Singleton WebSocket connection manager for broadcasting incident events.
#
# Day 71: WebSockets for live incident updates
#
# ConnectionManager tracks every open browser WebSocket connection.
# After a new incident is created (routes/incidents.py) or the AI
# pipeline finishes (services/incident_processor.py), the caller
# does `await manager.broadcast({...})` to push the event to all
# connected dashboards instantly.
#
# Designed to be safe in broadcast: if a connection is broken,
# we remove it silently instead of crashing the caller.

from typing import Callable, Optional

from fastapi import WebSocket


class ConnectionManager:
    """
    Tracks active WebSocket connections and broadcasts JSON messages to all of them.

    One global instance (`manager`) is created at the bottom of this file.
    Import and use that instance everywhere — do not create additional instances.
    """

    def __init__(self):
        # List of currently open WebSocket connections
        # We use a plain list; for very high concurrency a set would be faster,
        # but WebSocket objects are not hashable so list.remove() is the way.
        self.active_connections: list[WebSocket] = []

        # Optional hooks fired when the connection count crosses 0 <-> 1.
        # Wired in main.py rather than imported here, so this module stays
        # unaware of whatever it is switching on and off.
        self._on_first_connect: Optional[Callable[[], None]] = None
        self._on_last_disconnect: Optional[Callable[[], None]] = None

    def set_lifecycle(
        self,
        on_first_connect: Optional[Callable[[], None]] = None,
        on_last_disconnect: Optional[Callable[[], None]] = None,
    ) -> None:
        """Register callbacks for the first connection and the last departure.

        Both are plain synchronous callables: starting and stopping an asyncio
        task needs create_task() and cancel(), neither of which is awaited.
        Keeping them sync means disconnect() does not have to become a
        coroutine, which would change every call site.
        """
        self._on_first_connect = on_first_connect
        self._on_last_disconnect = on_last_disconnect

    @property
    def count(self) -> int:
        """Number of dispatchers currently connected."""
        return len(self.active_connections)

    async def connect(self, websocket: WebSocket) -> None:
        """Accept the handshake and register the connection."""
        await websocket.accept()
        self.active_connections.append(websocket)

        if len(self.active_connections) == 1 and self._on_first_connect:
            self._on_first_connect()

    def disconnect(self, websocket: WebSocket) -> None:
        """Remove a closed or errored connection from the list.

        The hook lives here rather than in the WebSocket route because
        broadcast() also removes connections: a browser that dies without a
        clean close is only noticed when a send to it fails. Hooking the route
        alone would leave the last disconnect unobserved.
        """
        if websocket not in self.active_connections:
            return

        self.active_connections.remove(websocket)

        if not self.active_connections and self._on_last_disconnect:
            self._on_last_disconnect()

    async def broadcast(self, message: dict) -> None:
        """
        Send a JSON message to every connected client.

        Dead connections (closed browser tabs, network drops) are detected
        when send_json raises and are removed so the list stays clean.
        This method never raises — a broadcast failure must not crash the
        request handler or AI pipeline that called it.
        """
        # Collect connections that fail so we can remove them after the loop
        # (mutating the list while iterating over it is undefined behaviour)
        dead: list[WebSocket] = []

        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                # Connection is broken — mark it for removal
                dead.append(connection)

        # Clean up dead connections outside the iteration loop
        for conn in dead:
            self.disconnect(conn)


# ── GLOBAL SINGLETON ──────────────────────────────────────
# Import this object everywhere; one shared state across the process.
manager = ConnectionManager()
