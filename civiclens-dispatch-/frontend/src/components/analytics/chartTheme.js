/* Recharts needs concrete colours, not utility classes, so these are read back
   off the CSS custom properties rather than duplicated as hex. index.css stays
   the only place a colour is defined.

   Tick labels deliberately use --text-muted: the previous #64748b sat at
   3.81:1 against the surface and failed AA, and axis labels are text. */

let cache = null

export function chartTokens() {
  if (cache) return cache
  const style = getComputedStyle(document.documentElement)
  const rgb = (name) => `rgb(${style.getPropertyValue(name).trim()})`

  cache = {
    surface: rgb('--surface'),
    raised: rgb('--surface-raised'),
    border: rgb('--border'),
    axis: rgb('--chart-axis'),
    tick: rgb('--text-muted'),
    ink: rgb('--text-primary'),
    // The only hue in the palette carrying no state meaning, so a non-status
    // series cannot be misread as a severity or a status.
    series: rgb('--accent'),
    severity: {
      low: rgb('--severity-low'),
      medium: rgb('--severity-medium'),
      // A filled bar cannot use the chip's fill inversion, so `high` steps
      // down to a deeper red and `critical` keeps the chip's exact red.
      high: rgb('--severity-high-mark'),
      critical: rgb('--severity-critical'),
    },
  }
  return cache
}

export function axisProps(t) {
  return {
    tick: { fontSize: 11, fill: t.tick },
    axisLine: { stroke: t.axis },
    tickLine: false,
  }
}

export function tooltipProps(t, { crosshair = false } = {}) {
  return {
    contentStyle: {
      background: t.raised,
      border: `1px solid ${t.border}`,
      borderRadius: 4,
      fontSize: 13,
      color: t.ink,
      padding: '6px 10px',
    },
    labelStyle: { color: t.tick, fontWeight: 600, marginBottom: 2 },
    itemStyle: { color: t.ink },
    cursor: crosshair
      ? { stroke: t.axis, strokeWidth: 1 }
      : { fill: t.raised, fillOpacity: 0.5 },
  }
}

// Buckets are an ordinal risk scale, so they read from the severity tokens on
// the same thresholds RiskBar uses — a 70 in the panel and a 60-80 bar here
// must not disagree about what counts as high.
const BUCKET_SEVERITY = {
  '0-20': 'low',
  '20-40': 'medium',
  '40-60': 'medium',
  '60-80': 'high',
  '80-100': 'high',
}

export function bucketColor(t, bucket) {
  return t.severity[BUCKET_SEVERITY[bucket] ?? 'low']
}
