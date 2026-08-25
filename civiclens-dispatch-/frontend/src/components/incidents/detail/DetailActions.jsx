import { Zap, CircleCheck, RotateCcw, RefreshCw, Trash2, X, TriangleAlert } from 'lucide-react'

import { Button } from '../../ui/Button'

// Only the transitions that make sense from the current state are offered, so
// there is no "resolve" on an already-resolved incident to misfire on.
function StatusActions({ status, busy, onUpdate }) {
  if (status === 'resolved') {
    return (
      <Button variant="secondary" size="sm" icon={RotateCcw} loading={busy} onClick={() => onUpdate('pending')}>
        Reopen
      </Button>
    )
  }

  return (
    <>
      {status === 'pending' && (
        <Button variant="primary" size="sm" icon={Zap} loading={busy} onClick={() => onUpdate('active')}>
          Mark active
        </Button>
      )}
      <Button
        variant={status === 'active' ? 'primary' : 'secondary'}
        size="sm"
        icon={CircleCheck}
        loading={busy}
        onClick={() => onUpdate('resolved')}
      >
        Resolve
      </Button>
    </>
  )
}

export function DetailActions({
  status,
  busy,
  error,
  onDismissError,
  onUpdate,
  onReprocess,
  onDelete,
  onClose,
  canDelete,
}) {
  return (
    <div className="px-4 py-2.5 border-t border-border flex-shrink-0 flex flex-col gap-2">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded text-body border border-sev-high/40 text-sev-high"
        >
          <TriangleAlert size={13} className="shrink-0" aria-hidden="true" />
          <span className="flex-1">{error}</span>
          <button onClick={onDismissError} className="shrink-0 hover:opacity-70" aria-label="Dismiss error">
            <X size={13} />
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 flex-wrap">
        <StatusActions status={status} busy={busy} onUpdate={onUpdate} />
        <Button variant="ghost" size="sm" icon={RefreshCw} onClick={onReprocess}>
          Reprocess
        </Button>
        {canDelete && (
          <Button variant="danger" size="sm" icon={Trash2} loading={busy} onClick={onDelete}>
            Delete
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={onClose} className="ml-auto">
          Close
        </Button>
      </div>
    </div>
  )
}
