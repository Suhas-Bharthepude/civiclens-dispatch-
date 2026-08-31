import MapView from './MapView'
import { DetailPanelPresence } from '../incidents/detail/DetailPanelPresence'

/* The detail panel sits over the map rather than beside it. A side column
   would resize the map every time something is selected, and Leaflet measures
   its container once — a resize needs an explicit invalidateSize, which is a
   whole class of bug avoided by not reflowing at all. */
export function MapPane({ flaringIds, selectedId, onSelectIncident, onCloseDetail, userRole, showToast }) {
  return (
    <div className="flex-1 min-h-0 px-6 py-4 relative">
      <MapView flaringIds={flaringIds} selectedId={selectedId} onSelectIncident={onSelectIncident} />

      {/* Always mounted, because AnimatePresence has to outlive the panel to
          play its exit. pointer-events-none keeps this 440px strip from
          swallowing map clicks while it is empty; the panel itself re-enables
          them. */}
      <div className="absolute top-4 right-6 bottom-4 w-[440px] z-[820] pointer-events-none">
        <DetailPanelPresence
          incidentId={selectedId}
          onClose={onCloseDetail}
          onDeleted={onCloseDetail}
          userRole={userRole}
          showToast={showToast}
        />
      </div>
    </div>
  )
}
