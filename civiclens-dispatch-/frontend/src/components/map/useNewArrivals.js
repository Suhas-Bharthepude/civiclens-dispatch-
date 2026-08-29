import { useEffect, useRef, useState } from 'react'

import { diffArrivals } from './newArrivals'

// Long enough to outlast the flare animation, short enough that re-selecting a
// just-arrived marker does not replay it.
const FLARE_MS = 900

/* Returns the ids that have just arrived and should flare. Empty on the first
   pass, which is what keeps the initial set from flaring.

   The diff runs in an effect rather than during render: mutating the seen-set
   while rendering would be a side effect, and StrictMode's double invocation
   would swallow the arrival on the second pass. */
export function useNewArrivals(ids) {
  const seenRef = useRef(null)
  const timersRef = useRef(new Set())
  const [flaring, setFlaring] = useState(() => new Set())

  const key = ids.join(',')

  useEffect(() => {
    const { seen, arrived } = diffArrivals(seenRef.current, ids)
    seenRef.current = seen
    if (arrived.length === 0) return

    setFlaring((prev) => new Set([...prev, ...arrived]))

    const timer = setTimeout(() => {
      timersRef.current.delete(timer)
      setFlaring((prev) => {
        const next = new Set(prev)
        arrived.forEach((id) => next.delete(id))
        return next
      })
    }, FLARE_MS)
    timersRef.current.add(timer)
    // ids is rebuilt every render; key is the stable identity of its contents.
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
