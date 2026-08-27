import { useQuery, useQueries, useQueryClient } from '@tanstack/react-query'

import {
  checkHealth,
  getIncidents,
  getIncident,
  getPlaces,
  getStats,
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

// The list row carries only the columns the list query returned, so the panel
// used to render whatever subset that happened to be. This fetches the whole
// incident, but paints immediately from the row already in the list cache so
// selecting still feels instant; the fetch then reconciles in place.
export function useIncident(id) {
  const queryClient = useQueryClient()

  const cached = () => {
    for (const [, list] of queryClient.getQueriesData({ queryKey: ['incidents'] })) {
      const hit = Array.isArray(list) && list.find((i) => i.id === id)
      if (hit) return hit
    }
    return undefined
  }

  const query = useQuery({
    queryKey: keys.incident(id),
    queryFn: () => getIncident(id),
    enabled: id != null,
    placeholderData: cached,
  })

  // placeholderData is dropped the moment the query settles into an error, so
  // a failed detail fetch would blank a panel the list could still populate.
  // Falling back to the row keeps the panel usable and its actions live.
  return { ...query, data: query.data ?? cached() }
}

// The place catalogue is static content shipped with the backend, so it is
// fetched once and never refetched — no polling, no refetch on focus. The
// response carries coordinate_space alongside the places; both are needed to
// position anything, since a place's x/y is meaningless without the space it
// is expressed in.
export function usePlaces() {
  return useQuery({
    queryKey: keys.places,
    queryFn: getPlaces,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })
}

// Counts come from GET /incidents/stats, which aggregates in SQL. They used to
// be recomputed in the browser from a second full copy of the incident list.
export function useStats() {
  return useQuery({
    queryKey: keys.stats,
    queryFn: getStats,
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
