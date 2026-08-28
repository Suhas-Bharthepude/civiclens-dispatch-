import { CircleMarker, Tooltip } from 'react-leaflet'

import { severityOf, severityMarkColor } from '../../lib/severity'
import { toLatLng } from './mapSpace'

/* CircleMarker rather than the default pin: it takes a colour directly, so a
   marker can wear its severity token, and it sidesteps Leaflet's default icon,
   whose image paths break under a bundler.

   Radius carries severity as well as colour, so the ranking survives if hue is
   lost — critical is the largest mark, not merely a different red. */
const RADIUS = { low: 5, medium: 6, high: 7, critical: 9 }

// Read once. Two incidents at the same place produce coincident marks, and a
// stroke in the page background separates them instead of letting them merge
// into one blob.
let ringColor = null
function ring() {
  if (!ringColor) {
    const value = getComputedStyle(document.documentElement).getPropertyValue('--background')
    ringColor = `rgb(${value.trim()})`
  }
  return ringColor
}

export function IncidentMarkers({ positioned, space }) {
  return positioned.map(({ incident, x, y }) => {
    const meta = severityOf(incident.severity)
    const fill = severityMarkColor(incident.severity)

    return (
      <CircleMarker
        key={incident.id}
        center={toLatLng(x, y, space)}
        radius={RADIUS[meta.key] ?? RADIUS.low}
        pathOptions={{ color: ring(), weight: 2, fillColor: fill, fillOpacity: 1 }}
      >
        <Tooltip direction="top" offset={[0, -8]} opacity={1}>
          <span className="font-semibold">{meta.label}</span>
          {' · '}
          {incident.incident_type || 'unclassified'}
          <br />
          {incident.location || 'Unknown place'}
        </Tooltip>
      </CircleMarker>
    )
  })
}
