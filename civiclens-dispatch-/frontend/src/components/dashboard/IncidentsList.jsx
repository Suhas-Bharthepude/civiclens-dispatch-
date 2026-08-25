import { useState, useMemo } from 'react'
import { Search, X, RefreshCw, ClipboardList, AlertTriangle, Filter, ArrowUpDown } from 'lucide-react'

import { useIncidents } from '../../data/queries'
import IncidentTable from './IncidentTable'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Skeleton'
import { Button } from '../ui/Button'
import { Select } from '../ui/Select'
import { cn } from '../../lib/cn'
import useDebounce from '../../hooks/useDebounce'

function formatTimeAgo(timestamp) {
  if (!timestamp) return 'never'
  const secs = Math.floor((Date.now() - timestamp) / 1000)
  if (secs < 5) return 'just now'
  if (secs < 60) return `${secs}s ago`
  const mins = Math.floor(secs / 60)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

const TYPE_OPTIONS = [
  { value: 'all',            label: 'All Types'      },
  { value: 'fire',           label: 'Fire'           },
  { value: 'medical',        label: 'Medical'        },
  { value: 'police',         label: 'Police'         },
  { value: 'crime',          label: 'Crime'          },
  { value: 'infrastructure', label: 'Infrastructure' },
  { value: 'other',          label: 'Other'          },
]

const SORT_OPTIONS = [
  { value: 'created_at_desc',    label: 'Newest First'        },
  { value: 'created_at_asc',     label: 'Oldest First'        },
  { value: 'risk_score_desc',    label: 'Highest Risk'        },
  { value: 'risk_score_asc',     label: 'Lowest Risk'         },
  { value: 'severity_desc',      label: 'Severity ↓'          },
  { value: 'incident_type_asc',  label: 'Type (A→Z)'          },
]

const IncidentsList = ({ onSelectIncident, selectedIncidentId }) => {
  const [sortField, setSortField] = useState('created_at')
  const [sortDirection, setSortDirection] = useState('desc')
  const [filterType, setFilterType] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  // Resolved when the refresh control is hovered rather than on a timer. The
  // old 1s tick re-rendered every row once a second to keep a tooltip current,
  // and reading the clock during render is not safe to repeat anyway.
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState('')
  const debouncedSearch = useDebounce(searchTerm, 400)

  const {
    data: incidents = [],
    isPending,
    isFetching,
    isError,
    error,
    dataUpdatedAt,
    refetch,
  } = useIncidents(debouncedSearch)

  // A failed background refresh is reported inline; a failure with nothing
  // cached to fall back on takes over the panel below.
  const refreshFailed = isError && incidents.length > 0

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const handleSortSelect = (val) => {
    const parts = val.split('_')
    const dir   = parts.pop()
    setSortField(parts.join('_'))
    setSortDirection(dir)
  }

  const displayedIncidents = useMemo(() => {
    let result = incidents.filter(inc =>
      filterType === 'all' || inc.incident_type?.toLowerCase() === filterType
    )
    return [...result].sort((a, b) => {
      let valA = a[sortField], valB = b[sortField]
      if (valA == null) return 1
      if (valB == null) return -1
      const cmp = typeof valA === 'string' ? valA.localeCompare(valB) : (valA > valB ? 1 : valA < valB ? -1 : 0)
      return sortDirection === 'asc' ? cmp : -cmp
    })
  }, [incidents, sortField, sortDirection, filterType])

  if (isPending) {
    return (
      <div className="flex flex-col gap-2 h-full">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-11 w-full" />
        ))}
      </div>
    )
  }

  if (isError && incidents.length === 0) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Failed to load incidents"
        description={error?.message || 'The server did not respond.'}
        action={
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        }
      />
    )
  }

  const isFiltered = debouncedSearch || filterType !== 'all'
  const sortValue  = `${sortField}_${sortDirection}`

  return (
    <div className="flex flex-col h-full gap-3 overflow-hidden">

      {/* Filter bar */}
      <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">

        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            onKeyDown={e => { if (e.key === 'Escape') setSearchTerm('') }}
            placeholder="Search incidents…"
            aria-label="Search incidents"
            className={cn(
              'w-full pl-8 pr-8 py-1.5 text-body',
              'bg-surface-2 border border-border rounded-lg',
              'text-text-primary placeholder:text-text-muted',
              'focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30',
              'transition-colors',
            )}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Filter + Sort grouped in a single pill */}
        <div className="flex items-center bg-surface-2 border border-border rounded-xl overflow-visible">
          <Select
            value={filterType}
            onChange={setFilterType}
            options={TYPE_OPTIONS}
            icon={Filter}
            compact
          />
          <div className="w-px h-5 bg-border flex-shrink-0 mx-0.5" />
          <Select
            value={sortValue}
            onChange={handleSortSelect}
            options={SORT_OPTIONS}
            icon={ArrowUpDown}
            compact
          />
        </div>

        {/* Count + refresh */}
        <div className="flex items-center gap-2 ml-auto flex-shrink-0">
          <span className={cn(
            'text-caption tabular-nums px-2 py-0.5 rounded-full',
            isFiltered
              ? 'bg-accent/10 text-accent border border-accent/30'
              : 'text-text-muted',
          )}>
            {isFiltered
              ? `${displayedIncidents.length} / ${incidents.length}`
              : `${incidents.length} incident${incidents.length !== 1 ? 's' : ''}`
            }
          </span>

          {isFetching ? (
            <RefreshCw size={13} className="text-text-muted animate-spin" />
          ) : (
            <button
              onClick={() => refetch()}
              onMouseEnter={() => setLastUpdatedLabel(formatTimeAgo(dataUpdatedAt))}
              onFocus={() => setLastUpdatedLabel(formatTimeAgo(dataUpdatedAt))}
              className="text-text-muted hover:text-text-secondary transition-colors"
              title={lastUpdatedLabel ? `Last updated ${lastUpdatedLabel}` : 'Refresh incidents'}
              aria-label="Refresh incidents"
            >
              <RefreshCw size={13} />
            </button>
          )}

          {refreshFailed && (
            <span className="text-caption text-red-400">Refresh failed</span>
          )}
        </div>
      </div>

      {/* Empty state */}
      {displayedIncidents.length === 0 && (
        debouncedSearch ? (
          <EmptyState
            icon={Search}
            title={`No results for "${debouncedSearch}"`}
            description="Try different keywords or clear the search."
            action={<Button variant="ghost" size="sm" onClick={() => setSearchTerm('')}>Clear Search</Button>}
          />
        ) : filterType !== 'all' ? (
          <EmptyState
            icon={Filter}
            title={`No ${filterType} incidents`}
            description="Try a different type filter."
            action={<Button variant="ghost" size="sm" onClick={() => setFilterType('all')}>Clear Filter</Button>}
          />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="No incidents yet"
            description="Submit an incident using the New Incident button."
          />
        )
      )}

      {/* Table */}
      {displayedIncidents.length > 0 && (
        <div className="flex-1 overflow-hidden min-h-0">
          <IncidentTable
            incidents={displayedIncidents}
            selectedIncidentId={selectedIncidentId}
            onSelectIncident={onSelectIncident}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        </div>
      )}
    </div>
  )
}

export default IncidentsList
