import { useEffect } from 'react'
import { CircleCheck, TriangleAlert, Info, X } from 'lucide-react'

import { cn } from '../../lib/cn'

// Toasts sit on the same colour language as the rest of the console: success
// is the resolved green, error the high-severity red, warning the medium
// amber. The surface stays opaque so a toast is readable over the incident
// list rather than tinting it.
const VARIANTS = {
  success: { icon: CircleCheck, tone: 'border-state-resolved/50 text-state-resolved' },
  error: { icon: TriangleAlert, tone: 'border-sev-high/50 text-sev-high' },
  warning: { icon: TriangleAlert, tone: 'border-sev-medium/50 text-sev-medium' },
  info: { icon: Info, tone: 'border-state-active/50 text-state-active' },
}

function Toast({ message, type = 'info', duration = 5000, onClose }) {
  useEffect(() => {
    if (!onClose || !duration) return
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [duration, onClose])

  const { icon: Icon, tone } = VARIANTS[type] ?? VARIANTS.info

  return (
    <div
      className={cn(
        'flex items-start gap-2.5 px-3 py-2.5 rounded border bg-surface',
        'min-w-[280px] max-w-sm shadow-lg animate-toast-in',
        tone,
      )}
      role="status"
    >
      <Icon size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
      <span className="flex-1 text-body text-ink">{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 text-ink-muted hover:text-ink transition-colors"
          aria-label="Dismiss notification"
        >
          <X size={13} />
        </button>
      )}
    </div>
  )
}

export default Toast
