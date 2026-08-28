import MapView from './MapView'
import { DetailPanel } from '../incidents/detail/DetailPanel'

/* The detail panel sits over the map rather than beside it. A side column
   would resize the map every time something is selected, and Leaflet measures
   its container once — a resize needs an explicit invalidateSize, which is a
   whole class of bug avoided by not reflowing at all. */
export function MapPane({ selectedId, onSelectIncident, onCloseDetail, userRole, showToast }) {
  return (
    <div className="flex-1 min-h-0 px-6 py-4 relative">
      <MapView selectedId={selectedId} onSelectIncident={onSelectIncident} />

      {selectedId != null && (
        <div className="absolute top-4 right-6 bottom-4 w-[440px] z-[820]">
          <DetailPanel
            incidentId={selectedId}
            onClose={onCloseDetail}
            onDeleted={onCloseDetail}
            userRole={userRole}
            showToast={showToast}
          />
        </div>
      )}
    </div>
  )
}
