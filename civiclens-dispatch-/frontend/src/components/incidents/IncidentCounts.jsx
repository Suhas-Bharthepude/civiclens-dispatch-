import { useStats } from '../../data/queries'

// Replaces a row of four KPI cards that occupied ~100px to show four numbers.
// These are the same figures inline, which is roughly three more visible
// incidents. Reads GET /incidents/stats rather than counting a client-side
// copy of the list.
function Count({ label, value, tone = 'text-ink' }) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className={`text-body font-semibold tabular-nums ${tone}`}>{value}</span>
      <span className="text-label uppercase text-ink-muted">{label}</span>
    </span>
  )
}

export function IncidentCounts() {
  const { data, isPending } = useStats()

  if (isPending || !data) {
    return <span className="text-caption text-ink-muted">Loading counts…</span>
  }

  const severity = data.by_severity ?? {}
  const urgent = (severity.critical ?? 0) + (severity.high ?? 0)

  return (
    <div className="flex items-baseline gap-4">
      <Count label="total" value={data.total ?? 0} />
      <span className="w-px h-3 bg-border self-center" />
      <Count label="urgent" value={urgent} tone={urgent > 0 ? 'text-sev-high' : 'text-ink'} />
      <span className="w-px h-3 bg-border self-center" />
      <Count label="analysed" value={data.ai_processed_count ?? 0} />
    </div>
  )
}
