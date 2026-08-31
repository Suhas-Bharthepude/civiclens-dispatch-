import { useEffect, useRef, useState } from 'react'

import { diffArrivals } from '../lib/arrivals'

// Long enough to outlast the flare animation, short enough that re-selecting a
// just-arrived marker does not replay it.
const FLARE_MS = 900

/* The single arrival signal for the whole console.

   This deliberately lives above the views rather than inside the map. The map
   only mounts on its own tab, so an arrival that happened while a dispatcher
   was reading the live feed would never have been seen by it — and audio,
   toast and flare would each have had their own idea of what "new" means.
   One seen-set, mounted for as long as the session, keeps them agreeing.
  
   Returns the ids to flare, and calls onArrive once per batch for side
   effects that should happen exactly once — speaking and toasting. */
export function useArrivals(incidents, onArrive) {
  const seenRef = useRef(null)
  const timersRef = useRef(new Set())
  const onArriveRef = useRef(onArrive)
  const [flaring, setFlaring] = useState(() => new Set())

  // Kept in a ref so a caller passing a fresh callback each render does not
  // re-run the diff and re-announce incidents that already arrived.
  useEffect(() => {
    onArriveRef.current = onArrive
  })

  const key = incidents.map((incident) => incident.id).join(',')

  useEffect(() => {
    const ids = incidents.map((incident) => incident.id)
    const { seen, arrived } = diffArrivals(seenRef.current, ids)
    seenRef.current = seen
    if (arrived.length === 0) return

    setFlaring((prev) => new Set([...prev, ...arrived]))

    const arrivedSet = new Set(arrived)
    onArriveRef.current?.(incidents.filter((incident) => arrivedSet.has(incident.id)))

    const timer = setTimeout(() => {
      timersRef.current.delete(timer)
      setFlaring((prev) => {
        const next = new Set(prev)
        arrived.forEach((id) => next.delete(id))
        return next
      })
    }, FLARE_MS)
    timersRef.current.add(timer)
    // `incidents` is a fresh array every render; key is its stable identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach(clearTimeout)
      timers.clear()
    }
  }, [])

  return flaring
}
