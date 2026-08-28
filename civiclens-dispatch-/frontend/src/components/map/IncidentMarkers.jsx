import { IncidentMarker } from './IncidentMarker'

export function IncidentMarkers({ positioned, space, selectedId, onSelect }) {
  return positioned.map(({ incident, x, y }) => (
    <IncidentMarker
      key={incident.id}
      incident={incident}
      x={x}
      y={y}
      space={space}
      selected={incident.id === selectedId}
      onSelect={onSelect}
    />
  ))
}
