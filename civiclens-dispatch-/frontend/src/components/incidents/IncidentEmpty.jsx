import { ClipboardList, Search, Filter } from 'lucide-react'

import { EmptyState } from '../ui/EmptyState'
import { Button } from '../ui/Button'

// Which nothing-to-show this is matters: an empty search is the user's doing
// and needs an undo, an empty database is not and needs an explanation.
export function IncidentEmpty({ search, type, onClearSearch, onClearType }) {
  if (search) {
    return (
      <EmptyState
        icon={Search}
        title={`No results for "${search}"`}
        description="Try different keywords or clear the search."
        action={<Button variant="ghost" size="sm" onClick={onClearSearch}>Clear search</Button>}
      />
    )
  }

  if (type !== 'all') {
    return (
      <EmptyState
        icon={Filter}
        title={`No ${type} incidents`}
        description="Try a different type filter."
        action={<Button variant="ghost" size="sm" onClick={onClearType}>Clear filter</Button>}
      />
    )
  }

  return (
    <EmptyState
      icon={ClipboardList}
      title="No incidents yet"
      description="Submit an incident using the New Incident button."
    />
  )
}
