import { X } from 'lucide-react'

import { SeverityChip, StatusChip } from '../../ui/Chip'
import { RiskBar } from '../../ui/RiskBar'

// Incident type is deliberately uncoloured. It is a category, not a state, and
// giving it a hue would put a third colour language beside severity and status.
export function DetailHeader({ incident, riskPct, onClose }) {
  return (
    <div className="flex items-start justify-between px-4 py-3 border-b border-border flex-shrink-0">
      <div className="flex flex-col gap-2 min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-caption tabular-nums text-ink-muted">
            #{String(incident.id).padStart(4, '0')}
          </span>
          <span className="text-caption text-ink-2 capitalize">
            {incident.incident_type || 'Unclassified'}
          </span>
          <span className="w-px h-3 bg-border" />
          <SeverityChip value={incident.severity} />
          <StatusChip value={incident.status} />
        </div>
        {riskPct != null && <RiskBar score={riskPct} />}
      </div>

      <button
        onClick={onClose}
        className="p-1 rounded text-ink-muted hover:text-ink hover:bg-raised transition-colors shrink-0 ml-2"
        aria-label="Close incident detail"
      >
        <X size={15} />
      </button>
    </div>
  )
}
