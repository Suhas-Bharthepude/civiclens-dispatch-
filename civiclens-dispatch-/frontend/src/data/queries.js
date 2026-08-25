import { useQuery, useQueries } from '@tanstack/react-query'

import {
  checkHealth,
  getIncidents,
  getAIStatus,
  getAnalyticsSummary,
  getTimeseries,
  getRiskDistribution,
} from '../api/client'
import { keys } from './keys'
import { useStreamConnected } from './streamContext'

const HEALTH_INTERVAL = 30_000
const AI_STATUS_INTERVAL = 60_000
const INCIDENT_FALLBACK_INTERVAL = 30_000

// Polling is a fallback for the socket, not a parallel refresh loop: while the
// stream is up the cache is patched by push and this stays idle.
export function useIncidents(search = '') {
  const live = useStreamConnected()
  return useQuery({
    queryKey: keys.incidents(search),
    queryFn: () => getIncidents(search.trim() ? { search: search.trim() } : {}),
    refetchInterval: live ? false : INCIDENT_FALLBACK_INTERVAL,
    placeholderData: (prev) => prev,
  })
}

export function useHealth() {
  return useQuery({
    queryKey: keys.health,
    queryFn: checkHealth,
    refetchInterval: HEALTH_INTERVAL,
    retry: false,
  })
}

export function useAIStatus() {
  return useQuery({
    queryKey: keys.aiStatus,
    queryFn: getAIStatus,
    refetchInterval: AI_STATUS_INTERVAL,
    retry: false,
  })
}

export function useAnalytics() {
  const results = useQueries({
    queries: [
      { queryKey: [...keys.analytics, 'summary'], queryFn: getAnalyticsSummary },
      { queryKey: [...keys.analytics, 'timeseries'], queryFn: () => getTimeseries(30) },
      { queryKey: [...keys.analytics, 'risk'], queryFn: getRiskDistribution },
    ],
  })
  const [summary, timeseries, risk] = results
  return {
    summary: summary.data ?? null,
    timeseries: timeseries.data ?? [],
    riskDist: risk.data ?? [],
    isLoading: results.some((r) => r.isLoading),
    error: results.find((r) => r.error)?.error ?? null,
    refetch: () => results.forEach((r) => r.refetch()),
  }
}
