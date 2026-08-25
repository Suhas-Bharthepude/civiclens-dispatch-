export function ChartCard({ title, subtitle, children }) {
  return (
    <div className="flex flex-col gap-3 px-4 py-3 bg-surface border border-border rounded">
      <div>
        <h3 className="text-heading text-ink">{title}</h3>
        {subtitle && <p className="text-caption text-ink-muted mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}
