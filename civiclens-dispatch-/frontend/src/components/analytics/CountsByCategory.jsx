import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

import { severityOf } from '../../lib/severity'
import { chartTokens, axisProps, tooltipProps } from './chartTheme'
import { ChartCard } from './ChartCard'

const fmtName = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '—')

function Chart({ data, colorFor }) {
  const t = chartTokens()

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }} barCategoryGap="25%">
        <CartesianGrid stroke={t.border} vertical={false} />
        <XAxis dataKey="name" {...axisProps(t)} tickFormatter={fmtName} interval={0} />
        <YAxis allowDecimals={false} {...axisProps(t)} axisLine={false} width={32} />
        <Tooltip {...tooltipProps(t)} formatter={(v) => [v, 'Incidents']} labelFormatter={fmtName} />
        <Bar dataKey="count" radius={[3, 3, 0, 0]} maxBarSize={44}>
          {data.map((row) => (
            <Cell key={row.name} fill={colorFor(t, row.name)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// Incident type is nominal — fire is not more or less than medical — so every
// bar takes one hue and the axis carries the identity. Colouring each bar
// differently would double-encode bar length and burn the only free channel.
export function CountsByType({ data }) {
  return (
    <ChartCard title="By incident type">
      <Chart data={data} colorFor={(t) => t.series} />
    </ChartCard>
  )
}

// Severity is ordered and already has a colour language everywhere else in the
// console, so the bars wear it. This is the one place per-bar colour is
// information rather than decoration.
export function CountsBySeverity({ data }) {
  return (
    <ChartCard title="By severity">
      <Chart data={data} colorFor={(t, name) => t.severity[severityOf(name).key]} />
    </ChartCard>
  )
}
