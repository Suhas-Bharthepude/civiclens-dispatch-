import { IncidentMarker } from './IncidentMarker'

// The flare set is computed once in Console, above the views, so an incident
// that arrives while the live feed is open is the same "new" the alerts saw.
export function IncidentMarkers({ positioned, space, selectedId, flaringIds, onSelect }) {
  return positioned.map(({ incident, x, y }) => (
    <IncidentMarker
      key={incident.id}
      incident={incident}
      x={x}
      y={y}
      space={space}
      selected={incident.id === selectedId}
      flare={flaringIds?.has(incident.id) ?? false}
      onSelect={onSelect}
    />
  ))
}
