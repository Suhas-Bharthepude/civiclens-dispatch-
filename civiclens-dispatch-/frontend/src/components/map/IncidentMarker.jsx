import { useEffect, useRef } from 'react'
import { CircleMarker, Tooltip } from 'react-leaflet'

import { severityOf, severityMarkColor } from '../../lib/severity'
import { toLatLng } from './mapSpace'
import { cssColor } from './cssColor'

const RADIUS = { low: 5, medium: 6, high: 7, critical: 9 }
const SELECTED_BONUS = 4

export function IncidentMarker({ incident, x, y, space, selected, onSelect }) {
  const layerRef = useRef(null)
  const meta = severityOf(incident.severity)
  const base = RADIUS[meta.key] ?? RADIUS.low
  const label = `${meta.label} ${incident.incident_type || 'incident'} at ${incident.location || 'an unknown place'}`

  /* Leaflet renders a CircleMarker as a bare SVG <path>: not focusable, and it
     fires no keyboard events, because Path only binds mouse ones. Promoting
     that element is what makes the markers reachable, rather than bolting a
     parallel list of controls beside the map — the thing that is visible is
     the thing that takes focus.

     Set from an effect rather than the layer's `add` event so the attributes
     follow later changes: a socket update can change an incident's severity,
     and a stale aria-label would then describe the wrong thing. */
  useEffect(() => {
    const element = layerRef.current?.getElement()
    if (!element) return

    element.setAttribute('tabindex', '0')
    element.setAttribute('role', 'button')
    element.setAttribute('aria-label', label)
    element.setAttribute('aria-pressed', String(selected))

    const onKeyDown = (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      // Space scrolls the page by default, and Leaflet binds its own key
      // handlers on the container.
      event.preventDefault()
      event.stopPropagation()
      onSelect(incident)
    }

    element.addEventListener('keydown', onKeyDown)
    return () => element.removeEventListener('keydown', onKeyDown)
  }, [label, selected, incident, onSelect])

  return (
    <CircleMarker
      ref={layerRef}
      center={toLatLng(x, y, space)}
      radius={selected ? base + SELECTED_BONUS : base}
      pathOptions={{
        // Selection wears the accent, which sits outside the severity palette,
        // so a selected marker cannot be misread as a more severe one. The
        // fill still carries severity; only the ring changes.
        color: selected ? cssColor('--accent') : cssColor('--background'),
        weight: selected ? 3 : 2,
        fillColor: severityMarkColor(incident.severity),
        fillOpacity: 1,
      }}
      eventHandlers={{ click: () => onSelect(incident) }}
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
}
