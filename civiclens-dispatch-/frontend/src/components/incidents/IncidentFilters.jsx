import { Search, X, Filter, ArrowUpDown, RefreshCw } from 'lucide-react'

import { Select } from '../ui/Select'
import { cn } from '../../lib/cn'

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'fire', label: 'Fire' },
  { value: 'medical', label: 'Medical' },
  { value: 'police', label: 'Police' },
  { value: 'crime', label: 'Crime' },
  { value: 'infrastructure', label: 'Infrastructure' },
  { value: 'other', label: 'Other' },
]

const SORT_OPTIONS = [
  { value: 'created_at_desc', label: 'Newest First' },
  { value: 'created_at_asc', label: 'Oldest First' },
  { value: 'risk_score_desc', label: 'Highest Risk' },
  { value: 'risk_score_asc', label: 'Lowest Risk' },
  { value: 'severity_desc', label: 'Severity' },
  { value: 'incident_type_asc', label: 'Type (A→Z)' },
]

export function IncidentFilters({
  search,
  onSearch,
  type,
  onType,
  sort,
  onSort,
  shown,
  total,
  filtered,
  isFetching,
  onRefresh,
}) {
  return (
    <div className="flex items-center gap-2 flex-shrink-0">
      <div className="relative flex-1 min-w-48">
        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') onSearch('') }}
          placeholder="Search incidents…"
          aria-label="Search incidents"
          className={cn(
            'w-full h-7 pl-8 pr-8 text-body bg-raised border border-border rounded',
            'text-ink placeholder:text-ink-muted',
            'focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30',
          )}
        />
        {search && (
          <button
            onClick={() => onSearch('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
            aria-label="Clear search"
          >
            <X size={13} />
          </button>
        )}
      </div>

      <div className="flex items-center bg-raised border border-border rounded">
        <Select value={type} onChange={onType} options={TYPE_OPTIONS} icon={Filter} compact />
        <div className="w-px h-5 bg-border flex-shrink-0" />
        <Select value={sort} onChange={onSort} options={SORT_OPTIONS} icon={ArrowUpDown} compact />
      </div>

      <span className="text-caption tabular-nums text-ink-muted whitespace-nowrap">
        {filtered ? `${shown} / ${total}` : `${total}`}
      </span>

      <button
        onClick={onRefresh}
        disabled={isFetching}
        aria-label="Refresh incidents"
        className="text-ink-muted hover:text-ink disabled:opacity-60"
      >
        <RefreshCw size={13} className={isFetching ? 'animate-spin' : undefined} />
      </button>
    </div>
  )
}

export { TYPE_OPTIONS, SORT_OPTIONS }
