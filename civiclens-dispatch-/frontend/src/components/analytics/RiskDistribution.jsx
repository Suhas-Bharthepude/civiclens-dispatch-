import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

import { chartTokens, axisProps, tooltipProps, bucketColor } from './chartTheme'
import { ChartCard } from './ChartCard'

// Ordered buckets, so they wear the severity scale on the same thresholds
// RiskBar uses in the detail panel.
export function RiskDistribution({ data }) {
  const t = chartTokens()

  return (
    <ChartCard
      title="Risk score distribution"
      subtitle="AI-processed incidents, grouped by score"
    >
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }} barCategoryGap="25%">
          <CartesianGrid stroke={t.border} vertical={false} />
          <XAxis dataKey="bucket" {...axisProps(t)} interval={0} />
          <YAxis allowDecimals={false} {...axisProps(t)} axisLine={false} width={32} />
          <Tooltip
            {...tooltipProps(t)}
            formatter={(v) => [v, 'Incidents']}
            labelFormatter={(b) => `Risk ${b}`}
          />
          <Bar dataKey="count" radius={[3, 3, 0, 0]} maxBarSize={56}>
            {data.map((row) => (
              <Cell key={row.bucket} fill={bucketColor(t, row.bucket)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
