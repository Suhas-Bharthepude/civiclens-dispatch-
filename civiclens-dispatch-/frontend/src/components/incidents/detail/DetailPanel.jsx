import { useState } from 'react'
import { ClipboardList, TriangleAlert } from 'lucide-react'

import { useIncident } from '../../../data/queries'
import { useUpdateStatus, useDeleteIncident, useReprocessIncident } from '../../../data/mutations'
import { EmptyState } from '../../ui/EmptyState'
import { Button } from '../../ui/Button'
import { DetailHeader } from './DetailHeader'
import { DetailFacts } from './DetailFacts'
import { DetailAI } from './DetailAI'
import { DetailActions } from './DetailActions'

const ref = (id) => `#${String(id).padStart(4, '0')}`

function Shell({ children }) {
  return (
    <div className="h-full flex flex-col bg-surface border border-border rounded overflow-hidden">
      {children}
    </div>
  )
}

export function DetailPanel({ incidentId, onClose, onDeleted, userRole, showToast }) {
  const [error, setError] = useState(null)
  const { data: incident, isError, error: fetchError, refetch } = useIncident(incidentId)

  const updateStatus = useUpdateStatus()
  const removeIncident = useDeleteIncident()
  const reprocess = useReprocessIncident()
  const busy = updateStatus.isPending || removeIncident.isPending

  if (incidentId == null) {
    return (
      <Shell>
        <div className="h-full flex items-center justify-center">
          <EmptyState
            icon={ClipboardList}
            title="No incident selected"
            description="Select an incident to see its full report, AI analysis and attachments."
          />
        </div>
      </Shell>
    )
  }

  // Only a hard failure with nothing cached takes over the panel; otherwise the
  // placeholder row keeps the panel usable while the full fetch retries.
  if (isError && !incident) {
    return (
      <Shell>
        <div className="h-full flex items-center justify-center">
          <EmptyState
            icon={TriangleAlert}
            title={`Could not load ${ref(incidentId)}`}
            description={fetchError?.message || 'The server did not respond.'}
            action={<Button variant="secondary" size="sm" onClick={() => refetch()}>Retry</Button>}
          />
        </div>
      </Shell>
    )
  }

  if (!incident) return <Shell><div className="h-full" /></Shell>

  const riskPct = incident.risk_score != null ? Math.round(incident.risk_score * 100) : null

  const handleStatusChange = (status) => {
    setError(null)
    updateStatus.mutate({ id: incident.id, status }, {
      onSuccess: () => showToast?.(`Incident ${ref(incident.id)} marked ${status}`, 'success'),
      onError: (err) => setError(`Failed to update: ${err.message}`),
    })
  }

  const handleDelete = () => {
    if (!window.confirm(`Permanently delete incident ${ref(incident.id)}? This cannot be undone.`)) return
    setError(null)
    removeIncident.mutate(incident.id, {
      onSuccess: () => {
        showToast?.(`Incident ${ref(incident.id)} deleted`, 'info')
        onDeleted?.()
      },
      onError: (err) => setError(`Delete failed: ${err.message}`),
    })
  }

  const handleReprocess = () => {
    reprocess.mutate(incident.id, {
      onSuccess: () => showToast?.(`Reprocessing queued for ${ref(incident.id)}`, 'info'),
      onError: (err) => showToast?.(`Failed to reprocess: ${err.message}`, 'error'),
    })
  }

  return (
    <Shell>
      <DetailHeader incident={incident} riskPct={riskPct} onClose={onClose} />

      {/* Keyed on the incident so switching selection replays the fade without
          a state flag toggled from an effect. */}
      <div key={incident.id} className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3 animate-fade-in">
        <DetailFacts incident={incident} />
        <DetailAI incident={incident} riskPct={riskPct} />
      </div>

      <DetailActions
        status={incident.status || 'pending'}
        busy={busy}
        error={error}
        onDismissError={() => setError(null)}
        onUpdate={handleStatusChange}
        onReprocess={handleReprocess}
        onDelete={handleDelete}
        onClose={onClose}
        canDelete={userRole === 'admin'}
      />
    </Shell>
  )
}
