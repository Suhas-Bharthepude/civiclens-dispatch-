// Leaflet needs a colour string, not a utility class. These resolve the same
// custom properties the classes use, so index.css stays the only place a
// colour is defined. Cached: the tokens do not change at runtime.
const cache = new Map()

export function cssColor(variable) {
  if (!cache.has(variable)) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(variable)
    cache.set(variable, `rgb(${value.trim()})`)
  }
  return cache.get(variable)
}
