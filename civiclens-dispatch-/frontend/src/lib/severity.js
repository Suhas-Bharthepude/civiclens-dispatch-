import { Minus, ChevronsUp, TriangleAlert, OctagonAlert, Clock, Activity, CircleCheck } from 'lucide-react'

/* Severity and status rendering lived in seven files that disagreed with each
   other — the incident table drew `high` and `critical` in the identical red,
   which is the one distinction a dispatcher cannot afford to miss. Everything
   that paints a severity or a status reads from here.

   Each level carries a distinct glyph and its own word as well as a color.
   That redundancy is load-bearing, not decorative: `critical` and `high` share
   a hue (see index.css), so the filled chip and the octagon glyph are what
   actually separate them, including in grayscale. Never render the color alone. */

export const SEVERITY = {
  low: {
    key: 'low',
    label: 'Low',
    rank: 0,
    icon: Minus,
    chip: 'border-sev-low/40 text-sev-low',
    quiet: 'text-sev-low',
    dot: 'bg-sev-low',
  },
  medium: {
    key: 'medium',
    label: 'Medium',
    rank: 1,
    icon: ChevronsUp,
    chip: 'border-sev-medium/40 text-sev-medium',
    quiet: 'text-sev-medium',
    dot: 'bg-sev-medium',
  },
  high: {
    key: 'high',
    label: 'High',
    rank: 2,
    icon: TriangleAlert,
    chip: 'border-sev-high/50 text-sev-high',
    quiet: 'text-sev-high',
    dot: 'bg-sev-high',
  },
  critical: {
    key: 'critical',
    label: 'Critical',
    rank: 3,
    icon: OctagonAlert,
    // Inverted rather than outlined. This is the only fill in the scale, which
    // is what distinguishes it from `high` at the same hue.
    chip: 'border-sev-critical bg-sev-critical text-background font-semibold',
    quiet: 'text-sev-critical font-semibold',
    dot: 'bg-sev-critical',
  },
}

export const STATUS = {
  pending: {
    label: 'Pending',
    icon: Clock,
    chip: 'border-state-pending/40 text-state-pending',
    quiet: 'text-state-pending',
    dot: 'bg-state-pending',
  },
  active: {
    label: 'Active',
    icon: Activity,
    chip: 'border-state-active/40 text-state-active',
    quiet: 'text-state-active',
    dot: 'bg-state-active',
  },
  resolved: {
    label: 'Resolved',
    icon: CircleCheck,
    chip: 'border-state-resolved/40 text-state-resolved',
    quiet: 'text-state-resolved',
    dot: 'bg-state-resolved',
  },
}

// The API leaves severity null until the classifier has run, so unknown values
// resolve to `low` rather than throwing or rendering an empty cell.
export function severityOf(raw) {
  return SEVERITY[String(raw ?? '').toLowerCase()] ?? SEVERITY.low
}

export function statusOf(raw) {
  return STATUS[String(raw ?? '').toLowerCase()] ?? STATUS.pending
}

export function severityRank(raw) {
  return severityOf(raw).rank
}

/* Concrete colours for filled marks — map markers and chart bars. Leaflet and
   Recharts need a colour string, not a utility class, so these are read back
   off the same CSS custom properties the classes use; index.css stays the only
   place a colour is defined.

   `high` reads the deeper mark step rather than --severity-high: a filled mark
   cannot use the fill inversion that separates critical from high on the chips,
   so the two would be the same red. See index.css. */
const MARK_VARIABLE = {
  low: '--severity-low',
  medium: '--severity-medium',
  high: '--severity-high-mark',
  critical: '--severity-critical',
}

let markColors = null

export function severityMarkColor(raw) {
  if (!markColors) {
    const style = getComputedStyle(document.documentElement)
    markColors = Object.fromEntries(
      Object.entries(MARK_VARIABLE).map(([level, variable]) => [
        level,
        `rgb(${style.getPropertyValue(variable).trim()})`,
      ]),
    )
  }
  return markColors[severityOf(raw).key]
}

/* Siren pulse, scaled by severity. The numbers live here rather than in CSS so
   severity stays the one place a level is described; the marker feeds them to a
   single keyframe animation as custom properties.

   `scale` is how far the halo expands relative to the dot, `seconds` the period,
   `opacity` the peak brightness at the start of each ping. Critical is the only
   one meant to catch a wandering eye — the rest are progressively calmer, and
   low does not pulse at all, because a map where everything moves signals
   nothing. A null entry renders a static marker with no halo element. */
export const SEVERITY_PULSE = {
  critical: { scale: 2.6, seconds: 1.1, opacity: 0.55 },
  high: { scale: 2.1, seconds: 1.7, opacity: 0.38 },
  medium: { scale: 1.7, seconds: 2.6, opacity: 0.24 },
  low: null,
}

export function severityPulse(raw) {
  return SEVERITY_PULSE[severityOf(raw).key] ?? null
}

export const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low']
export const STATUS_ORDER = ['pending', 'active', 'resolved']
