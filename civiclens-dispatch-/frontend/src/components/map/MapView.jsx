import { MapContainer, ImageOverlay, ZoomControl } from 'react-leaflet'
import { CRS } from 'leaflet'
import { Map as MapIcon, TriangleAlert } from 'lucide-react'
import 'leaflet/dist/leaflet.css'

import { useIncidents, usePlaces } from '../../data/queries'
import { Skeleton } from '../ui/Skeleton'
import { EmptyState } from '../ui/EmptyState'
import { Button } from '../ui/Button'
import mapImage from '../../assets/kestrel-bay-map.svg'
import { readSpace, imageBounds, positionedIncidents } from './mapSpace'
import { IncidentMarkers } from './IncidentMarkers'
import { MapLegend } from './MapLegend'

const MapView = ({ flaringIds, selectedId, onSelectIncident }) => {
  const places = usePlaces()
  const incidentsQuery = useIncidents('')

  // Falls back to 1600x1000 when /places is unreachable, so a failed catalogue
  // fetch degrades the legend rather than breaking the geometry.
  const space = readSpace(places.data)
  const incidents = incidentsQuery.data ?? []
  const positioned = positionedIncidents(incidents)
  const unpinned = incidents.length - positioned.length

  if (incidentsQuery.isPending || places.isPending) {
    return <Skeleton className="h-full w-full" />
  }

  if (incidentsQuery.isError) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="Failed to load incidents"
        description={incidentsQuery.error?.message || 'The server did not respond.'}
        action={
          <Button variant="secondary" size="sm" onClick={() => incidentsQuery.refetch()}>
            Retry
          </Button>
        }
      />
    )
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded border border-border">
      <MapContainer
        // CRS.Simple: this is a flat image, so one unit is one source pixel and
        // no projection is involved. minZoom is negative because the image is
        // 1600 units wide and has to shrink to fit a smaller viewport.
        crs={CRS.Simple}
        bounds={imageBounds(space)}
        maxBounds={imageBounds(space)}
        maxBoundsViscosity={1}
        minZoom={-2}
        maxZoom={2}
        zoomSnap={0.25}
        attributionControl={false}
        // Leaflet puts the zoom control top-left, where the legend is. Bottom
        // left is the only free corner: the detail panel overlays the right.
        zoomControl={false}
        // Explicit height: Leaflet measures its container on init and renders
        // nothing at all if that height is zero.
        style={{ height: '100%', width: '100%', background: 'rgb(var(--background))' }}
      >
        <ZoomControl position="bottomleft" />
        <ImageOverlay url={mapImage} bounds={imageBounds(space)} />
        <IncidentMarkers
          positioned={positioned}
          space={space}
          selectedId={selectedId}
          flaringIds={flaringIds}
          onSelect={onSelectIncident}
        />
      </MapContainer>

      <MapLegend
        world={places.data?.world}
        shown={positioned.length}
        unpinned={unpinned}
        placesFailed={places.isError}
        selectionOffMap={
          selectedId != null && !positioned.some(({ incident }) => incident.id === selectedId)
        }
      />

      {positioned.length === 0 && (
        <div className="absolute inset-x-0 bottom-6 flex justify-center pointer-events-none">
          <p className="flex items-center gap-2 px-3 py-2 rounded border border-border bg-surface text-body text-ink-2">
            <MapIcon size={14} className="text-ink-muted" aria-hidden="true" />
            No incidents have map coordinates yet
          </p>
        </div>
      )}
    </div>
  )
}

export default MapView
