import { severityOf, statusOf } from '../../lib/severity'
import { cn } from '../../lib/cn'

function Chip({ meta, className }) {
  const Icon = meta.icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 h-[18px] px-1.5 rounded border text-label uppercase',
        meta.chip,
        className,
      )}
    >
      <Icon size={11} strokeWidth={2.5} aria-hidden="true" className="shrink-0" />
      {meta.label}
    </span>
  )
}

export function SeverityChip({ value, className }) {
  const meta = severityOf(value)
  return <Chip meta={meta} className={className} />
}

export function StatusChip({ value, className }) {
  const meta = statusOf(value)
  return <Chip meta={meta} className={className} />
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
