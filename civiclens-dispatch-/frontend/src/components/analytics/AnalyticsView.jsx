import { BarChart3, TriangleAlert } from 'lucide-react'

import { useAnalytics } from '../../data/queries'
import { Skeleton } from '../ui/Skeleton'
import { EmptyState } from '../ui/EmptyState'
import { Button } from '../ui/Button'
import { SummaryTiles } from './SummaryTiles'
import { IncidentsOverTime } from './IncidentsOverTime'
import { CountsByType, CountsBySeverity } from './CountsByCategory'
import { RiskDistribution } from './RiskDistribution'

function Loading() {
  return (
    <div className="flex flex-col gap-3 max-w-5xl mx-auto">
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-20" />)}
      </div>
      <Skeleton className="h-64" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-56" />
        <Skeleton className="h-56" />
      </div>
      <Skeleton className="h-56" />
    </div>
  )
}

const AnalyticsView = () => {
  const { summary, timeseries, riskDist, isLoading, error, refetch } = useAnalytics()

  if (isLoading) return <Loading />

  if (error) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="Failed to load analytics"
        description={error.message || 'The server did not respond.'}
        action={<Button variant="secondary" size="sm" onClick={refetch}>Retry</Button>}
      />
    )
  }

  if (!summary || !summary.total_incidents) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Nothing to chart yet"
        description="Analytics appear once incidents have been reported and processed."
      />
    )
  }

  return (
    <div className="flex flex-col gap-3 max-w-5xl mx-auto">
      <SummaryTiles summary={summary} />
      <IncidentsOverTime data={timeseries} />
      <div className="grid grid-cols-2 gap-3">
        <CountsByType data={summary.by_type ?? []} />
        <CountsBySeverity data={summary.by_severity ?? []} />
      </div>
      <RiskDistribution data={riskDist} />
    </div>
  )
}

export default AnalyticsView
