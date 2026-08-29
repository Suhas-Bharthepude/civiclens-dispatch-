import { useState, useEffect, useCallback } from 'react'
import { Plus } from 'lucide-react'

import useToast from './hooks/useToast'
import { useStreamConnected } from './data/streamContext'

import { IncidentList } from './components/incidents/IncidentList'
import { IncidentCounts } from './components/incidents/IncidentCounts'
import { DetailPanelPresence } from './components/incidents/detail/DetailPanelPresence'
import { DetailPanelEmpty } from './components/incidents/detail/DetailShell'
import SubmitIncidentForm from './components/forms/SubmitIncidentForm'
import ToastContainer from './components/shared/ToastContainer'
import AnalyticsView from './components/analytics/AnalyticsView'
import { MapPane } from './components/map/MapPane'
import { SlideOver } from './components/ui/SlideOver'
import { Button } from './components/ui/Button'
import { AppHeader } from './components/shell/AppHeader'
import { useAuth } from './context/authContext'
import LoginPage from './pages/LoginPage'

function Console({ user, logout }) {
  const [selectedId, setSelectedId] = useState(null)
  const [activeView, setActiveView] = useState('live')
  const [formOpen, setFormOpen] = useState(false)

  const { toasts, showToast, removeToast } = useToast()
  const wsConnected = useStreamConnected()

  // Closing the panel used to drop focus on <body>, so the next Tab restarted
  // from the top of the page. Focus goes back to the row the list was resting
  // on — the roving tabindex marks it — but only on an explicit close, so
  // arrowing through the list does not yank focus around.
  const closeDetail = useCallback(() => {
    setSelectedId(null)
    requestAnimationFrame(() => {
      document.querySelector('[role="grid"] tr[tabindex="0"]')?.focus()
    })
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && selectedId) closeDetail()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selectedId, closeDetail])

  useEffect(() => {
    const titles = { analytics: 'Analytics', map: 'Map', live: 'Live Feed' }
    document.title = `${titles[activeView] ?? 'Live Feed'} — CivicLens Dispatch`
  }, [activeView])

  const handleSubmitted = () => {
    setFormOpen(false)
    showToast('Incident submitted — dispatchers notified', 'success')
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <AppHeader
        activeView={activeView}
        onViewChange={setActiveView}
        wsConnected={wsConnected}
        user={user}
        onLogout={logout}
      />

      {activeView === 'analytics' ? (
        <div className="flex-1 overflow-auto p-6">
          <AnalyticsView />
        </div>
      ) : activeView === 'map' ? (
        <MapPane
          selectedId={selectedId}
          onSelectIncident={(incident) => setSelectedId(incident.id)}
          onCloseDetail={closeDetail}
          userRole={user.role}
          showToast={showToast}
        />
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
              <DetailPanelPresence
                incidentId={selectedId}
                fallback={<DetailPanelEmpty />}
                onClose={closeDetail}
                onDeleted={closeDetail}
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
