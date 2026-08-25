import { cn } from '../../lib/cn'

// Risk escalates the same way severity does, so it reads from the same scale
// instead of a private red/amber/green. Low risk is the neutral step, not
// green — green means resolved everywhere else in the console.
function barColor(score) {
  if (score >= 60) return { bar: 'bg-sev-high', text: 'text-sev-high' }
  if (score >= 30) return { bar: 'bg-sev-medium', text: 'text-sev-medium' }
  return { bar: 'bg-sev-low', text: 'text-sev-low' }
}

export function RiskBar({ score, className }) {
  const pct    = Math.min(100, Math.max(0, score ?? 0))
  const colors = barColor(pct)
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="w-16 h-1.5 rounded-full bg-border overflow-hidden flex-shrink-0">
        <div
          className={cn('h-full rounded-full transition-all duration-300', colors.bar)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={cn('font-mono text-caption tabular-nums font-semibold', colors.text)}>
        {pct}
        <span className="text-ink-muted font-normal">/100</span>
      </span>
    </div>
  )
}
