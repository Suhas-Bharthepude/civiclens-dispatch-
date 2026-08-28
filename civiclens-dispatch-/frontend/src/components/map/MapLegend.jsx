import { SEVERITY_ORDER, SEVERITY } from '../../lib/severity'
import { cn } from '../../lib/cn'

// Sits over the map rather than beside it so the image keeps the full pane.
// pointer-events-none everywhere except nothing — it is purely a key, so it
// must never intercept a drag meant for the map.
export function MapLegend({ world, shown, unpinned, placesFailed }) {
  return (
    <div className="absolute top-3 left-3 z-[810] pointer-events-none">
      <div className="rounded border border-border bg-surface/95 px-3 py-2 flex flex-col gap-2">
        <div>
          <p className="text-caption text-ink">{world || 'Kestrel Bay'}</p>
          <p className="text-label uppercase text-ink-muted mt-0.5">
            {shown} pinned
            {unpinned > 0 && ` · ${unpinned} without coordinates`}
          </p>
        </div>

        <ul className="flex flex-col gap-1">
          {SEVERITY_ORDER.map((level) => (
            <li key={level} className="flex items-center gap-1.5">
              <span
                className={cn('rounded-full shrink-0', SEVERITY[level].dot)}
                style={{ width: level === 'critical' ? 10 : 7, height: level === 'critical' ? 10 : 7 }}
              />
              <span className="text-caption text-ink-2">{SEVERITY[level].label}</span>
            </li>
          ))}
        </ul>

        {placesFailed && (
          <p className="text-caption text-sev-high">Place catalogue unavailable — using default map size</p>
        )}
      </div>
    </div>
  )
}
