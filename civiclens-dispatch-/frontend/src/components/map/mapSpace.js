/* The map is a flat image, not geography, so Leaflet runs on CRS.Simple where
   one unit is one pixel of the source image.

   Two conversions are needed, and both are easy to get subtly wrong:

   1. Axis order. Leaflet positions are [lat, lng], which on CRS.Simple means
      [y, x] — the reverse of how the place data reads.

   2. Y direction. CRS.Simple counts y upward from the bottom. The SVG viewBox
      and places.json count y downward from the top. With the overlay pinned to
      bounds [[0,0],[height,width]], the image's top edge sits at y = height,
      so `height - y` maps one space onto the other. Northreach at y=130 lands
      at 870, near the top, which is where it belongs.

   Both live here: a marker converted differently from the overlay is a marker
   in the wrong city. */

export const DEFAULT_SPACE = { width: 1600, height: 1000 }

function positiveOr(value, fallback) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export function readSpace(placesDocument) {
  const space = placesDocument?.coordinate_space
  return {
    width: positiveOr(space?.width, DEFAULT_SPACE.width),
    height: positiveOr(space?.height, DEFAULT_SPACE.height),
  }
}

export function imageBounds(space) {
  return [[0, 0], [space.height, space.width]]
}

export function toLatLng(x, y, space) {
  return [space.height - y, x]
}

// Null coordinates are expected: an incident can be filed without being pinned.
// Number(null) is 0 and Number.isFinite(0) is true, so the empty cases have to
// be rejected before coercing, or every unpinned incident lands at the origin.
export function coordinate(value) {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function positionedIncidents(incidents) {
  return incidents
    .map((incident) => ({
      incident,
      x: coordinate(incident.map_x),
      y: coordinate(incident.map_y),
    }))
    .filter(({ x, y }) => x !== null && y !== null)
}
