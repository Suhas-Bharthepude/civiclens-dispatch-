import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

import { DetailPanel } from './DetailPanel'

/* The one place the panel's entrance is described.

   Both callers need it, but they mount it differently: the map renders the
   panel only while something is selected, while the live feed keeps a column
   permanently in the grid and swaps its contents. Wrapping here rather than at
   each call site means the timing is defined once — and it is what lets the
   exit actually play, since AnimatePresence has to outlive the panel it is
   animating away.

   `fallback` is what shows when nothing is selected. The live feed passes its
   empty state; the map passes nothing, because there the panel simply is not
   there. It sits behind the animating panel, so closing reveals it rather than
   cutting to it. */

// Matches the slide-over and the toast, so panels across the app share one
// sense of timing. Expo-out settles rather than bounces.
const EASE = [0.16, 1, 0.3, 1]
const DURATION = 0.22
const OFFSET = 16

export function DetailPanelPresence({ incidentId, fallback = null, ...panelProps }) {
  const reduceMotion = useReducedMotion()
  const offset = reduceMotion ? 0 : OFFSET

  return (
    <div className="relative h-full">
      {incidentId == null && fallback}

      <AnimatePresence initial={false}>
        {incidentId != null && (
          <motion.div
            // A constant key, not the incident id: clicking between markers
            // swaps the contents without replaying the entrance, which would
            // be noise on every selection.
            key="detail-panel"
            className="absolute inset-0 pointer-events-auto"
            initial={{ opacity: 0, x: offset }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: offset }}
            transition={{ duration: reduceMotion ? 0.01 : DURATION, ease: EASE }}
          >
            <DetailPanel incidentId={incidentId} {...panelProps} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
