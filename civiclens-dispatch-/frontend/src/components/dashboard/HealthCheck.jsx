import { useHealth } from '../../data/queries'
import { StatusDot } from '../ui/StatusDot'

const HealthCheck = () => {
  const { data, isPending, isError } = useHealth()

  const state = isPending ? 'checking' : isError || !data ? 'error' : 'ok'
  const dot = state === 'ok' ? 'live' : state === 'error' ? 'error' : 'idle'
  const label = state === 'ok' ? 'API' : state === 'error' ? 'API Offline' : 'API…'

  return (
    <span className="flex items-center gap-1.5">
      <StatusDot variant={dot} size="sm" />
      <span className="text-caption text-text-muted">{label}</span>
    </span>
  )
}

export default HealthCheck
