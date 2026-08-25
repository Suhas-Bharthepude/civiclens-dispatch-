import { SeverityChip, StatusChip } from '../ui/Chip'
import { cn } from '../../lib/cn'
import { COLUMNS } from './columns'

// 28px tall so a 1440x900 screen holds ~25 without scrolling. Every cell is
// single-line and truncates; nothing here may wrap or the density target goes.
export function IncidentRow({ incident, selected, active, index, onSelect, onFocusRow }) {
  return (
    <tr
      role="row"
      tabIndex={active ? 0 : -1}
      aria-selected={selected}
      data-row-index={index}
      onClick={() => onSelect(incident)}
      onFocus={() => onFocusRow(index)}
      className={cn(
        'h-7 cursor-pointer border-b border-border/60 outline-none',
        'focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-accent',
        selected ? 'bg-raised' : 'hover:bg-raised/60',
      )}
    >
      <td role="gridcell" className={COLUMNS[0].className}>
        <SeverityChip value={incident.severity} />
      </td>
      <td role="gridcell" className={`${COLUMNS[1].className} text-caption tabular-nums text-ink-muted`}>
        {String(incident.id).padStart(4, '0')}
      </td>
      <td role="gridcell" className={`${COLUMNS[2].className} text-caption text-ink-2 capitalize truncate`}>
        {incident.incident_type || '—'}
      </td>
      <td role="gridcell" className={`${COLUMNS[3].className} text-body text-ink truncate max-w-0`}>
        {incident.description}
      </td>
      <td role="gridcell" className={`${COLUMNS[4].className} text-caption text-ink-muted truncate`}>
        {incident.location || '—'}
      </td>
      <td role="gridcell" className={`${COLUMNS[5].className} text-caption tabular-nums text-ink-2`}>
        {incident.risk_score != null ? Math.round(incident.risk_score * 100) : '—'}
      </td>
      <td role="gridcell" className={COLUMNS[6].className}>
        <StatusChip value={incident.status} quiet />
      </td>
      <td role="gridcell" className={`${COLUMNS[7].className} text-caption tabular-nums text-ink-muted`}>
        {relativeTime(incident.created_at)}
      </td>
    </tr>
  )
}

function relativeTime(iso) {
  if (!iso) return '—'
  const secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (secs < 60) return 'now'
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  return `${Math.floor(hrs / 24)}d`
}
