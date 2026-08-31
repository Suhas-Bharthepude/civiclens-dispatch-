import { useCallback, useState } from 'react'

import { useSpeechAlerts } from './useSpeechAlerts'
import { alertable, burstPhrase, dispatchPhrase, toastTone, TOAST_CAP } from '../lib/dispatchAlert'

/* Owns everything about announcing an arrival: whether alerts are on, what
   gets said, and what gets shown. Console only has to hand it a toast function
   and hand `announce` to the arrival signal.

   Session state, not localStorage — the preference lasts as long as the shift,
   which is the right lifetime for something that makes noise. */
export function useIncidentAlerts(showToast) {
  const [enabled, setEnabled] = useState(false)
  const speech = useSpeechAlerts(enabled)

  /* Opt-in as a whole, not just the audio: an unasked-for toast every time
     something lands is its own kind of noise. Where speech is unavailable the
     toast still fires, so the feature degrades rather than disappears. */
  const announce = useCallback((arrived) => {
    if (!enabled) return

    const urgent = alertable(arrived)
    if (urgent.length === 0) return

    urgent.slice(0, TOAST_CAP).forEach((incident) => {
      showToast(dispatchPhrase(incident), toastTone(incident))
    })

    speech.speak(burstPhrase(urgent))
  }, [enabled, showToast, speech])

  const toggle = useCallback(() => {
    setEnabled((previous) => {
      const next = !previous
      // Spoken inside the click, which is the gesture browsers require before
      // any audio is allowed to play.
      if (next) speech.prime()
      return next
    })
  }, [speech])

  return { enabled, supported: speech.supported, announce, toggle }
}
