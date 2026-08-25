import { useAIStatus } from '../../data/queries'
import { StatusDot } from '../ui/StatusDot'

const STATUS_MAP = {
  healthy:  { dot: 'live',  label: 'AI' },
  degraded: { dot: 'idle',  label: 'AI' },
  down:     { dot: 'error', label: 'AI' },
  checking: { dot: 'idle',  label: 'AI' },
  unknown:  { dot: 'idle',  label: 'AI' },
}

function AIStatusIndicator() {
  const { data, isPending, isError } = useAIStatus()

  const status = isPending ? 'checking' : isError ? 'unknown' : data?.pipeline_status || 'unknown'
  const modelsReady = data?.models_ready ?? 0
  const modelsTotal = data?.models_total ?? 4
  const cfg = STATUS_MAP[status] ?? STATUS_MAP.unknown

  return (
    <span
      className="flex items-center gap-1.5 cursor-default"
      title={`${modelsReady}/${modelsTotal} AI models responding`}
    >
      <StatusDot variant={cfg.dot} size="sm" />
      <span className="text-caption text-text-muted">
        {cfg.label} {status !== 'checking' ? `${modelsReady}/${modelsTotal}` : '…'}
      </span>
    </span>
  )
}

export default AIStatusIndicator
