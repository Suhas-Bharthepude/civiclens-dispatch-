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
import { COLUMNS } from './columns'
import { useRovingRows } from '../../hooks/useRovingRows'
import { IncidentEmpty } from './IncidentEmpty'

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
  const { bodyRef, activeIndex, onKeyDown, setActiveIndex } = useRovingRows(shown, onSelectIncident)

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

      {/* The feed updates itself over the socket, so the count change is the
          only cue a screen reader gets that something arrived. */}
      <p className="sr-only" aria-live="polite">
        {shown.length} incident{shown.length === 1 ? '' : 's'} shown
      </p>

      {shown.length === 0 ? (
        <IncidentEmpty
          search={debouncedSearch}
          type={type}
          onClearSearch={() => setSearch('')}
          onClearType={() => setType('all')}
        />
      ) : (
        <div className="flex-1 overflow-auto min-h-0 border border-border rounded">
          <table role="grid" aria-label="Incidents" className="w-full table-fixed border-collapse">
            <thead className="sticky top-0 bg-surface z-10">
              <tr className="border-b border-border">
                {COLUMNS.map((c) => (
                  <th key={c.label} className={`${c.className} h-6 text-label uppercase text-ink-muted text-left font-semibold`}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody ref={bodyRef} onKeyDown={onKeyDown}>
              {shown.map((incident, index) => (
                <IncidentRow
                  key={incident.id}
                  incident={incident}
                  index={index}
                  selected={incident.id === selectedIncidentId}
                  active={index === activeIndex}
                  onSelect={onSelectIncident}
                  onFocusRow={setActiveIndex}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
