import { ClipboardList } from 'lucide-react'

import { EmptyState } from '../../ui/EmptyState'

export function DetailShell({ children }) {
  return (
    <div className="h-full flex flex-col bg-surface border border-border rounded overflow-hidden">
      {children}
    </div>
  )
}

// Lifted out of DetailPanel so the Live Feed can keep showing it underneath
// while the real panel animates in and out over the top.
export function DetailPanelEmpty() {
  return (
    <DetailShell>
      <div className="h-full flex items-center justify-center">
        <EmptyState
          icon={ClipboardList}
          title="No incident selected"
          description="Select an incident to see its full report, AI analysis and attachments."
        />
      </div>
    </DetailShell>
  )
}
