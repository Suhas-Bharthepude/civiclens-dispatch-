import { useCallback, useEffect } from 'react'

// Measured and level, closer to a radio call than a reading voice. Below the
// default deliberately: an address read too quickly is an address reread.
const RATE = 0.82
const PITCH = 0.95
const VOLUME = 0.9

const isSupported = () =>
  typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined'

/* Browser speech only — no key, no network, nothing leaves the machine.
   Where speechSynthesis is missing the caller still toasts; `supported` is
   reported so the UI can say so rather than appearing broken. */
export function useSpeechAlerts(enabled) {
  const supported = isSupported()

  const utter = useCallback((text) => {
    if (!supported) return false

    /* Everything here is wrapped because speech is the least important thing
       the console does and must never be able to stop it. Implementations
       differ, throw on unavailable voices, and are disabled outright by some
       policies; an alert that cannot be spoken degrades to the toast that was
       already shown, and the failure is logged rather than raised. */
    try {
      const synth = window.speechSynthesis

      /* Chrome's engine can be left paused by a backgrounded tab or a previous
         cancel, and a paused engine accepts utterances forever without ever
         producing audio. resume() on an engine that is not paused is a no-op,
         so this is cheap insurance rather than a special case. */
      try {
        synth.resume()
      } catch { /* not pausable, or already running */ }

      /* Throttle: cancel only a busy engine, then speak the newest.

         speechSynthesis queues natively, so without this a burst plays end to
         end and a dispatcher hears an announcement for an incident that landed
         a minute ago. Cancelling biases toward what is true now, which is the
         right bias for a live board — and it is why a burst is summarised into
         one sentence upstream rather than pushed as several utterances.

         The guard matters: cancel() before every utterance is the pattern that
         wedges Chrome into speaking:true, pending:true and no sound, which
         nothing short of a reload clears. Cancelling only when there is
         something to interrupt keeps the newest-wins behaviour for real bursts
         while leaving the common single-alert case alone. */
      if (synth.speaking || synth.pending) {
        synth.cancel()
      }

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = RATE
      utterance.pitch = PITCH
      utterance.volume = VOLUME
      synth.speak(utterance)
      return true
    } catch (err) {
      console.warn('Speech alert could not be spoken:', err)
      return false
    }
  }, [supported])

  const speak = useCallback((text) => (enabled ? utter(text) : false), [enabled, utter])

  /* Spoken inside the click that enables alerts. Browsers gate audio behind a
     user gesture, and this both satisfies that and confirms out loud that the
     thing is on — which is the only honest way to test a speaker toggle. */
  const prime = useCallback(() => utter('Voice alerts on'), [utter])

  // Going quiet has to be immediate: finishing the sentence after being muted
  // is exactly what someone reaching for the toggle does not want.
  useEffect(() => {
    if (!supported || enabled) return
    try {
      window.speechSynthesis.cancel()
    } catch { /* nothing to stop */ }
  }, [enabled, supported])

  useEffect(() => () => {
    try {
      if (isSupported()) window.speechSynthesis.cancel()
    } catch { /* nothing to stop */ }
  }, [])

  return { supported, speak, prime }
}
