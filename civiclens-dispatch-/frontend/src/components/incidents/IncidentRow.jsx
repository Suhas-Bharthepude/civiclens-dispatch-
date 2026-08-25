import { SeverityChip, StatusChip } from '../ui/Chip'
import { cn } from '../../lib/cn'

// 28px tall so a 1440x900 screen holds ~25 without scrolling. Every cell is
// single-line and truncates; nothing here may wrap or the density target goes.
export function IncidentRow({ incident, selected, onSelect }) {
  return (
    <tr
      onClick={() => onSelect(incident)}
      aria-selected={selected}
      className={cn(
        'h-7 cursor-pointer border-b border-border/60',
        selected ? 'bg-raised' : 'hover:bg-raised/60',
      )}
    >
      <td className="pl-2 pr-1 w-[92px]">
        <SeverityChip value={incident.severity} />
      </td>
      <td className="px-1 w-[54px] text-caption tabular-nums text-ink-muted">
        {String(incident.id).padStart(4, '0')}
      </td>
      <td className="px-1 w-[88px] text-caption text-ink-2 capitalize truncate">
        {incident.incident_type || '—'}
      </td>
      <td className="px-1 text-body text-ink truncate max-w-0">
        {incident.description}
      </td>
      <td className="px-1 w-[130px] text-caption text-ink-muted truncate">
        {incident.location || '—'}
      </td>
      <td className="px-1 w-[46px] text-caption tabular-nums text-ink-2 text-right">
        {incident.risk_score != null ? Math.round(incident.risk_score * 100) : '—'}
      </td>
      <td className="px-1 w-[92px]">
        <StatusChip value={incident.status} quiet />
      </td>
      <td className="pl-1 pr-2 w-[62px] text-caption tabular-nums text-ink-muted text-right">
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
