import { useState, useEffect } from 'react'
import { Activity, BarChart3, Plus, LogOut, Siren } from 'lucide-react'

import useToast from './hooks/useToast'
import { useIncidents } from './data/queries'
import { useStreamConnected } from './data/streamContext'

import HealthCheck from './components/dashboard/HealthCheck'
import { IncidentList } from './components/incidents/IncidentList'
import { IncidentCounts } from './components/incidents/IncidentCounts'
import IncidentDetail from './components/dashboard/IncidentDetail'
import SubmitIncidentForm from './components/forms/SubmitIncidentForm'
import ToastContainer from './components/shared/ToastContainer'
import AIStatusIndicator from './components/dashboard/AIStatusIndicator'
import AnalyticsView from './components/analytics/AnalyticsView'
import { Tabs } from './components/ui/Tabs'
import { SlideOver } from './components/ui/SlideOver'
import { Button } from './components/ui/Button'
import { StatusDot } from './components/ui/StatusDot'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'

const VIEW_TABS = [
  { id: 'live', label: 'Live Feed', icon: Activity },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

function Console({ user, logout }) {
  const [selectedId, setSelectedId] = useState(null)
  const [activeView, setActiveView] = useState('live')
  const [formOpen, setFormOpen] = useState(false)

  const { toasts, showToast, removeToast } = useToast()
  const wsConnected = useStreamConnected()

  // Read the selection back out of the cache rather than holding a copy of the
  // row. A status change repaints the cache, and the panel follows it; the old
  // copy had to be patched by hand through a callback.
  const { data: incidents = [] } = useIncidents('')
  const selectedIncident = incidents.find((i) => i.id === selectedId) ?? null

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && selectedId) setSelectedId(null)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selectedId])

  useEffect(() => {
    document.title = activeView === 'analytics'
      ? 'Analytics — CivicLens Dispatch'
      : 'Live Feed — CivicLens Dispatch'
  }, [activeView])

  const handleSubmitted = () => {
    setFormOpen(false)
    showToast('Incident submitted — dispatchers notified', 'success')
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <header className="flex items-center h-14 px-6 border-b border-border bg-surface flex-shrink-0 gap-4">
        <div className="flex items-center gap-2.5 flex-shrink-0 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
            <Siren size={14} className="text-accent-fg" />
          </div>
          <span className="text-body font-semibold text-text-primary whitespace-nowrap">CivicLens Dispatch</span>
        </div>

        <div className="flex-1 flex justify-center">
          <Tabs tabs={VIEW_TABS} active={activeView} onChange={setActiveView} />
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <StatusDot variant={wsConnected ? 'live' : 'idle'} size="sm" />
              <span className="text-caption text-text-muted">{wsConnected ? 'Live' : 'Polling'}</span>
            </span>
            <span className="w-px h-3 bg-border" />
            <AIStatusIndicator />
            <span className="w-px h-3 bg-border" />
            <HealthCheck />
          </div>

          <span className="w-px h-4 bg-border" />
          <span className="text-caption text-text-muted">{user.username}</span>

          <button
            onClick={logout}
            title="Sign out"
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors focus:outline-none"
          >
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {activeView === 'analytics' ? (
        <div className="flex-1 overflow-auto p-6">
          <AnalyticsView />
        </div>
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden px-6 py-4 gap-3">
          <div className="flex-1 grid grid-cols-12 gap-4 overflow-hidden min-h-0">
            <div className="col-span-7 flex flex-col overflow-hidden min-h-0">
              <div className="flex items-center justify-between mb-2 flex-shrink-0 h-7">
                <div className="flex items-baseline gap-4">
                  <h2 className="text-heading text-ink">Incidents</h2>
                  <IncidentCounts />
                </div>
                <Button variant="primary" size="sm" icon={Plus} onClick={() => setFormOpen(true)}>
                  New Incident
                </Button>
              </div>
              <div className="flex-1 overflow-hidden min-h-0">
                <IncidentList
                  onSelectIncident={(incident) => setSelectedId(incident.id)}
                  selectedIncidentId={selectedId}
                />
              </div>
            </div>

            <div className="col-span-5 overflow-hidden min-h-0">
              <IncidentDetail
                incident={selectedIncident}
                onClose={() => setSelectedId(null)}
                onDeleted={() => setSelectedId(null)}
                userRole={user.role}
                showToast={showToast}
              />
            </div>
          </div>
        </div>
      )}

      <SlideOver open={formOpen} onClose={() => setFormOpen(false)} title="New Incident Report">
        <SubmitIncidentForm onSubmitted={handleSubmitted} />
      </SlideOver>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  )
}

// Split so the console's queries never mount for a signed-out visitor — they
// would fire against the API with no token and 401.
function App() {
  const { user, logout } = useAuth()
  if (!user) return <LoginPage />
  return <Console user={user} logout={logout} />
}

export default App
