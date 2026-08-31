import { severityOf, severityRank } from './severity'

/* Only the top of the scale is worth interrupting someone for. Medium and low
   arrive silently — a console that announces everything is a console people
   mute, which would cost the alerts that matter. */
const ALERT_LEVELS = new Set(['high', 'critical'])

export const TOAST_CAP = 3

export function alertable(incidents) {
  return incidents
    .filter((incident) => ALERT_LEVELS.has(severityOf(incident.severity).key))
    .sort((a, b) => severityRank(b.severity) - severityRank(a.severity))
}

// "Critical fire, Ashgrove Stadium" — the order a dispatcher needs it in:
// how bad, what kind, where.
export function dispatchPhrase(incident) {
  const meta = severityOf(incident.severity)
  const kind = incident.incident_type || 'incident'
  const where = incident.location || 'location unknown'
  return `${meta.label} ${kind}, ${where}`
}

/* A burst becomes one sentence rather than a recital. Reading six incidents
   aloud takes longer than the next six take to arrive, and the backlog would
   describe a map that has already moved on. */
export function burstPhrase(incidents) {
  const [first, ...rest] = incidents
  if (rest.length === 0) return dispatchPhrase(first)
  return `${dispatchPhrase(first)}. Plus ${rest.length} more.`
}

export function toastTone(incident) {
  return severityOf(incident.severity).key === 'critical' ? 'error' : 'warning'
}
