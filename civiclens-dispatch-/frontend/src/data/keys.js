// Every cache key in one place so the stream patcher and the mutations cannot
// drift from the hooks that read them. `incidents` is keyed by the search term
// because that is the only filter the API applies; type and sort are narrowed
// client-side off the same cached list, so changing them must not refetch.
export const keys = {
  incidents: (search = '') => ['incidents', search],
  incident: (id) => ['incident', id],
  stats: ['stats'],
  places: ['places'],
  health: ['health'],
  aiStatus: ['ai-status'],
  analytics: ['analytics'],
}
