import { Activity, Map as MapIcon, BarChart3, LogOut, Siren, Volume2, VolumeX } from 'lucide-react'

import HealthCheck from '../dashboard/HealthCheck'
import AIStatusIndicator from '../dashboard/AIStatusIndicator'
import { Tabs } from '../ui/Tabs'
import { StatusDot } from '../ui/StatusDot'
import { cn } from '../../lib/cn'

const VIEW_TABS = [
  { id: 'live', label: 'Live Feed', icon: Activity },
  { id: 'map', label: 'Map', icon: MapIcon },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

function Divider() {
  return <span className="w-px h-3 bg-border" aria-hidden="true" />
}

export function AppHeader({
  activeView,
  onViewChange,
  wsConnected,
  user,
  onLogout,
  voiceEnabled,
  voiceSupported,
  onToggleVoice,
}) {
  return (
    <header className="flex items-center h-14 px-6 border-b border-border bg-surface flex-shrink-0 gap-4">
      <div className="flex items-center gap-2.5 flex-shrink-0 min-w-0">
        <div className="w-7 h-7 rounded bg-accent flex items-center justify-center flex-shrink-0">
          <Siren size={14} className="text-accent-ink" aria-hidden="true" />
        </div>
        <span className="text-body font-semibold text-ink whitespace-nowrap">CivicLens Dispatch</span>
      </div>

      <div className="flex-1 flex justify-center">
        <Tabs tabs={VIEW_TABS} active={activeView} onChange={onViewChange} />
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="flex items-center gap-3">
          {/* Announced politely: the connection can drop without any action by
              the user, and the fallback changes how fresh the list is. */}
          <span className="flex items-center gap-1.5" aria-live="polite">
            <StatusDot variant={wsConnected ? 'live' : 'idle'} size="sm" />
            <span className="text-caption text-ink-muted">
              {wsConnected ? 'Live' : 'Polling'}
              <span className="sr-only">
                {wsConnected ? ' — receiving updates' : ' — socket unavailable, refreshing on a timer'}
              </span>
            </span>
          </span>
          <Divider />
          <AIStatusIndicator />
          <Divider />
          <HealthCheck />
        </div>

        <span className="w-px h-4 bg-border" aria-hidden="true" />

        {/* Off by default. The accent marks it as on rather than a severity
            colour, since this is a preference and not a state of the world. */}
        <button
          onClick={onToggleVoice}
          aria-pressed={voiceEnabled}
          title={
            voiceSupported
              ? 'Spoken alerts for high and critical incidents'
              : 'This browser has no speech support — alerts will show as toasts only'
          }
          aria-label={voiceEnabled ? 'Turn off spoken alerts' : 'Turn on spoken alerts'}
          className={cn(
            'p-1.5 rounded transition-colors',
            voiceEnabled ? 'text-accent hover:bg-raised' : 'text-ink-muted hover:text-ink hover:bg-raised',
          )}
        >
          {voiceEnabled
            ? <Volume2 size={14} aria-hidden="true" />
            : <VolumeX size={14} aria-hidden="true" />}
        </button>

        <span className="text-caption text-ink-muted">{user.username}</span>

        <button
          onClick={onLogout}
          title="Sign out"
          aria-label="Sign out"
          className="p-1.5 rounded text-ink-muted hover:text-ink hover:bg-raised transition-colors"
        >
          <LogOut size={14} aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
