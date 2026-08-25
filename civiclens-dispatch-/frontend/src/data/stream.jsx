import { useEffect, useRef, useState, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import { keys } from './keys'
import { StreamContext } from './streamContext'

const WS_URL =
  (import.meta.env.VITE_API_URL || 'http://localhost:8000')
    .replace('https://', 'wss://')
    .replace('http://', 'ws://') + '/ws/incidents'

const INITIAL_RETRY_MS = 1_000
const MAX_RETRY_MS = 30_000

// A pushed incident is the freshest copy there is, so it is written straight
// into the cache. Refetching in response to a push would throw away the payload
// the server just handed us and double the request count on a busy feed.
function applyEvent(queryClient, event) {
  const incident = event?.incident
  if (!incident) return

  const patchList = (updater) =>
    queryClient.setQueriesData({ queryKey: ['incidents'] }, (list) =>
      Array.isArray(list) ? updater(list) : list,
    )

  if (event.event === 'incident_created') {
    // The socket can replay an incident this client just created, so dedupe.
    patchList((list) =>
      list.some((i) => i.id === incident.id) ? list : [incident, ...list],
    )
  } else if (event.event === 'incident_updated') {
    patchList((list) => list.map((i) => (i.id === incident.id ? incident : i)))
    queryClient.setQueryData(keys.incident(incident.id), incident)
  } else {
    return
  }

  queryClient.invalidateQueries({ queryKey: keys.stats })
}

export function IncidentStreamProvider({ children }) {
  const queryClient = useQueryClient()
  const [connected, setConnected] = useState(false)

  const socketRef = useRef(null)
  // Reconnecting means calling `connect` from inside `connect`; the ref breaks
  // that cycle without making the callback depend on itself.
  const connectRef = useRef(null)
  const retryDelayRef = useRef(INITIAL_RETRY_MS)
  const reconnectTimer = useRef(null)
  const mountedRef = useRef(true)

  const connect = useCallback(() => {
    if (!mountedRef.current) return

    const socket = new WebSocket(WS_URL)
    socketRef.current = socket

    socket.onopen = () => {
      if (!mountedRef.current) {
        socket.close()
        return
      }
      setConnected(true)
      retryDelayRef.current = INITIAL_RETRY_MS
    }

    socket.onmessage = (message) => {
      try {
        applyEvent(queryClient, JSON.parse(message.data))
      } catch {
        // A malformed frame must not tear down a working connection.
      }
    }

    socket.onclose = () => {
      if (!mountedRef.current) return
      setConnected(false)
      const delay = retryDelayRef.current
      retryDelayRef.current = Math.min(delay * 2, MAX_RETRY_MS)
      reconnectTimer.current = setTimeout(() => connectRef.current?.(), delay)
    }

    // onerror always precedes onclose; closing here routes both paths through
    // the reconnect scheduled above.
    socket.onerror = () => socket.close()
  }, [queryClient])

  useEffect(() => {
    connectRef.current = connect
  }, [connect])

  useEffect(() => {
    mountedRef.current = true
    connect()
    return () => {
      mountedRef.current = false
      clearTimeout(reconnectTimer.current)
      socketRef.current?.close()
    }
  }, [connect])

  return <StreamContext.Provider value={connected}>{children}</StreamContext.Provider>
}
