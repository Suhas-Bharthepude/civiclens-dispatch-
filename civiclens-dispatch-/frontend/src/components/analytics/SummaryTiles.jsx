const fmtRisk = (v) => `${Math.round((v ?? 0) * 100)}`
const fmtName = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '—')

// Typographic rather than boxed: no coloured left border, no icon in a rounded
// square. The number is the content and it carries the hierarchy itself.
function Tile({ label, value, suffix }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-3 bg-surface border border-border rounded">
      <span className="text-display text-ink tabular-nums leading-none">
        {value}
        {suffix && <span className="text-body text-ink-muted ml-1">{suffix}</span>}
      </span>
      <span className="text-label uppercase text-ink-muted">{label}</span>
    </div>
  )
}

export function SummaryTiles({ summary }) {
  return (
    <div className="grid grid-cols-4 gap-3">
      <Tile label="Total incidents" value={summary.total_incidents ?? 0} />
      <Tile label="Average risk" value={fmtRisk(summary.average_risk_score)} suffix="/100" />
      <Tile label="High severity" value={summary.high_severity_count ?? 0} />
      <Tile label="Most common type" value={fmtName(summary.most_common_type)} />
    </div>
  )
}
