import { severityOf, statusOf } from '../../lib/severity'
import { cn } from '../../lib/cn'

// `quiet` drops the frame and keeps the glyph and the word. In a list of two
// dozen rows a bordered chip in every status cell competes with the severity
// column, and severity is what the eye should land on first.
function Chip({ meta, quiet, className }) {
  const Icon = meta.icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 h-[18px] text-label uppercase',
        quiet ? 'px-0' : 'px-1.5 rounded border',
        quiet ? meta.quiet : meta.chip,
        className,
      )}
    >
      <Icon size={11} strokeWidth={2.5} aria-hidden="true" className="shrink-0" />
      {meta.label}
    </span>
  )
}

export function SeverityChip({ value, quiet, className }) {
  return <Chip meta={severityOf(value)} quiet={quiet} className={className} />
}

export function StatusChip({ value, quiet, className }) {
  return <Chip meta={statusOf(value)} quiet={quiet} className={className} />
}

// For the list, where a full chip per row would out-shout the incident text.
export function SeverityDot({ value, className }) {
  const meta = severityOf(value)
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', meta.dot, className)} aria-hidden="true" />
      <span className="sr-only">{meta.label} severity</span>
    </span>
  )
}
