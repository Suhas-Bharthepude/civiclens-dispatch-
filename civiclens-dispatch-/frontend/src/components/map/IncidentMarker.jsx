import { useEffect, useMemo, useRef } from 'react'
import { Marker, Tooltip } from 'react-leaflet'
import { divIcon } from 'leaflet'

import { severityOf, severityMarkColor, severityPulse } from '../../lib/severity'
import { toLatLng } from './mapSpace'

// Dot diameters in px. Size carries severity alongside colour, so the ranking
// survives if hue is lost.
const DIAMETER = { low: 10, medium: 12, high: 14, critical: 18 }

/* divIcon rather than CircleMarker.
   A CircleMarker is a bare SVG <path>, and Leaflet draws its circle with arc
   commands rather than <circle>, so there is no `r` to animate; scaling the
   path means fighting Leaflet's own transforms on the SVG root. A divIcon is
   plain HTML this file owns, where the halo is a child element animating
   transform and opacity — both composited, so forty of them cost nothing.

   It also improves the keyboard story: Leaflet sets tabIndex=0 and
   role="button" on a marker icon itself, which is what the previous version
   had to hand-apply to the SVG path. The tradeoff is losing pathOptions, so
   colour and ring come from CSS custom properties instead — no real loss,
   since those now resolve from the same tokens as everything else. */
function buildIcon({ meta, fill, pulse, selected, flare }) {
  const size = DIAMETER[meta.key] ?? DIAMETER.low
  const style = [
    `--marker-fill:${fill}`,
    pulse && `--pulse-scale:${pulse.scale}`,
    pulse && `--pulse-seconds:${pulse.seconds}s`,
    pulse && `--pulse-opacity:${pulse.opacity}`,
  ].filter(Boolean).join(';')

  return divIcon({
    className: [
      'incident-marker',
      selected && 'incident-marker--selected',
      flare && 'incident-marker--flare',
    ].filter(Boolean).join(' '),
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html:
      `<span style="${style};position:absolute;inset:0">` +
      (pulse ? '<span class="incident-marker__halo"></span>' : '') +
      (flare ? '<span class="incident-marker__flare"></span>' : '') +
      '<span class="incident-marker__dot"></span>' +
      '</span>',
  })
}

export function IncidentMarker({ incident, x, y, space, selected, flare, onSelect }) {
  const markerRef = useRef(null)
  const meta = severityOf(incident.severity)
  const label = `${meta.label} ${incident.incident_type || 'incident'} at ${incident.location || 'an unknown place'}`

  const icon = useMemo(
    () => buildIcon({
      meta,
      fill: severityMarkColor(incident.severity),
      pulse: severityPulse(incident.severity),
      selected,
      flare,
    }),
    [meta, incident.severity, selected, flare],
  )

  // Leaflet gives the icon tabIndex and role, but its own key handling only
  // opens popups, which this map does not use. Enter and Space are wired here
  // so activation matches the incident list.
  useEffect(() => {
    const element = markerRef.current?.getElement()
    if (!element) return

    element.setAttribute('aria-label', label)
    element.setAttribute('aria-pressed', String(selected))

    const onKeyDown = (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      event.stopPropagation()
      onSelect(incident)
    }

    element.addEventListener('keydown', onKeyDown)
    return () => element.removeEventListener('keydown', onKeyDown)
  }, [label, selected, incident, onSelect, icon])

  return (
    <Marker
      ref={markerRef}
      position={toLatLng(x, y, space)}
      icon={icon}
      eventHandlers={{ click: () => onSelect(incident) }}
    >
      <Tooltip direction="top" offset={[0, -8]} opacity={1}>
        <span className="font-semibold">{meta.label}</span>
        {' · '}
        {incident.incident_type || 'unclassified'}
        <br />
        {incident.location || 'Unknown place'}
      </Tooltip>
    </Marker>
  )
}
