import { useState, useMemo } from 'react'
import { TriangleAlert } from 'lucide-react'

import { useIncidents } from '../../data/queries'
import { severityRank } from '../../lib/severity'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Skeleton'
import { Button } from '../ui/Button'
import useDebounce from '../../hooks/useDebounce'
import { IncidentFilters } from './IncidentFilters'
import { IncidentRow } from './IncidentRow'
import { IncidentEmpty } from './IncidentEmpty'

const COLUMNS = [
  { label: 'Severity', className: 'pl-2 pr-1 w-[92px]' },
  { label: 'ID', className: 'px-1 w-[54px]' },
  { label: 'Type', className: 'px-1 w-[88px]' },
  { label: 'Description', className: 'px-1' },
  { label: 'Location', className: 'px-1 w-[130px]' },
  { label: 'Risk', className: 'px-1 w-[46px] text-right' },
  { label: 'Status', className: 'px-1 w-[92px]' },
  { label: 'Age', className: 'pl-1 pr-2 w-[62px] text-right' },
]

// Severity is ordinal, so it sorts by rank rather than alphabetically — the
// old comparator put "critical" below "high" because c precedes h.
function compare(a, b, field) {
  if (field === 'severity') return severityRank(a.severity) - severityRank(b.severity)
  const [x, y] = [a[field], b[field]]
  if (x == null) return 1
  if (y == null) return -1
  return typeof x === 'string' ? x.localeCompare(y) : x > y ? 1 : x < y ? -1 : 0
}

export function IncidentList({ onSelectIncident, selectedIncidentId }) {
  const [sort, setSort] = useState('created_at_desc')
  const [type, setType] = useState('all')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)

  const { data: incidents = [], isPending, isFetching, isError, error, refetch } =
    useIncidents(debouncedSearch)

  const shown = useMemo(() => {
    const parts = sort.split('_')
    const direction = parts.pop()
    const field = parts.join('_')
    const narrowed = incidents.filter(
      (i) => type === 'all' || i.incident_type?.toLowerCase() === type,
    )
    return [...narrowed].sort((a, b) => {
      const result = compare(a, b, field)
      return direction === 'asc' ? result : -result
    })
  }, [incidents, sort, type])

  const filtered = Boolean(debouncedSearch) || type !== 'all'

  const filters = (
    <IncidentFilters
      search={search}
      onSearch={setSearch}
      type={type}
      onType={setType}
      sort={sort}
      onSort={setSort}
      shown={shown.length}
      total={incidents.length}
      filtered={filtered}
      isFetching={isFetching}
      onRefresh={() => refetch()}
    />
  )

  if (isPending) {
    return (
      <div className="flex flex-col h-full gap-2">
        {filters}
        {Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="h-7 w-full" />)}
      </div>
    )
  }

  if (isError && incidents.length === 0) {
    return (
      <div className="flex flex-col h-full gap-2">
        {filters}
        <EmptyState
          icon={TriangleAlert}
          title="Failed to load incidents"
          description={error?.message || 'The server did not respond.'}
          action={<Button variant="secondary" size="sm" onClick={() => refetch()}>Retry</Button>}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full gap-2 overflow-hidden">
      {filters}

      {shown.length === 0 ? (
        <IncidentEmpty
          search={debouncedSearch}
          type={type}
          onClearSearch={() => setSearch('')}
          onClearType={() => setType('all')}
        />
      ) : (
        <div className="flex-1 overflow-auto min-h-0 border border-border rounded">
          <table className="w-full table-fixed border-collapse">
            <thead className="sticky top-0 bg-surface z-10">
              <tr className="border-b border-border">
                {COLUMNS.map((c) => (
                  <th key={c.label} className={`${c.className} h-6 text-label uppercase text-ink-muted text-left font-semibold`}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((incident) => (
                <IncidentRow
                  key={incident.id}
                  incident={incident}
                  selected={incident.id === selectedIncidentId}
                  onSelect={onSelectIncident}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
