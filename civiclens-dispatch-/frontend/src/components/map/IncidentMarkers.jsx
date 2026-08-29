import { IncidentMarker } from './IncidentMarker'
import { useNewArrivals } from './useNewArrivals'

export function IncidentMarkers({ positioned, space, selectedId, onSelect }) {
  const flaring = useNewArrivals(positioned.map(({ incident }) => incident.id))

  return positioned.map(({ incident, x, y }) => (
    <IncidentMarker
      key={incident.id}
      incident={incident}
      x={x}
      y={y}
      space={space}
      selected={incident.id === selectedId}
      flare={flaring.has(incident.id)}
      onSelect={onSelect}
    />
  ))
}
