import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'

import { chartTokens, axisProps, tooltipProps } from './chartTheme'
import { ChartCard } from './ChartCard'

// Single series, so one hue and no legend — the title names it.
export function IncidentsOverTime({ data }) {
  const t = chartTokens()

  return (
    <ChartCard title="Incidents per day" subtitle="Last 30 days">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke={t.border} vertical={false} />
          <XAxis
            dataKey="date"
            {...axisProps(t)}
            tickFormatter={(d) => d.slice(5)}
            interval={4}
            minTickGap={12}
          />
          <YAxis allowDecimals={false} {...axisProps(t)} axisLine={false} width={32} />
          <Tooltip
            {...tooltipProps(t, { crosshair: true })}
            formatter={(v) => [v, 'Incidents']}
            labelFormatter={(d) => d}
          />
          <Line
            type="monotone"
            dataKey="count"
            stroke={t.series}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: t.series, stroke: t.surface, strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
