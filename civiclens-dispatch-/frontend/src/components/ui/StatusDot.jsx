import { cn } from '../../lib/cn'

// Reads from the status scale rather than a private green/grey/red, so a
// "live" dot in the header is the same green as a resolved incident.
const VARIANTS = {
  live: { color: 'bg-state-resolved', pulse: true },
  idle: { color: 'bg-state-pending', pulse: false },
  error: { color: 'bg-sev-high', pulse: false },
}

export function StatusDot({ variant = 'idle', size = 'md', className }) {
  const { color, pulse } = VARIANTS[variant] ?? VARIANTS.idle
  const sz = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'

  return (
    <span className={cn('relative inline-flex', className)}>
      {pulse && (
        <span
          className={cn('absolute inline-flex rounded-full opacity-75 animate-ping', sz, color)}
          aria-hidden="true"
        />
      )}
      <span className={cn('relative inline-flex rounded-full', sz, color)} />
    </span>
  )
}
