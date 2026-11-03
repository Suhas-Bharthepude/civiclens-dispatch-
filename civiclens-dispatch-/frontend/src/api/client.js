const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// The backend's global exception handlers (app/error_handlers.py) put the
// human-readable cause in `message`. `detail` is FastAPI's default shape, kept
// as a fallback for any response that bypasses those handlers. Reading either
// means a failure says what actually went wrong instead of a bare status code.
async function errorFrom(response, fallbackPrefix) {
  let reason
  try {
    const body = await response.json()
    reason = body?.message ?? body?.detail
  } catch { /* body wasn't JSON */ }
  // A non-string detail (e.g. a raw validation list) would render as
  // "[object Object]", so only text is shown.
  if (typeof reason !== 'string') reason = null
  return new Error(reason || `${fallbackPrefix}: HTTP ${response.status}`)
}

async function apiRequest(endpoint, options = {}) {
  // sessionStorage rather than localStorage: the token should expire with the
  // work session, not outlive it on a shared machine.
  const token = sessionStorage.getItem('auth_token')
  const headers = { ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers })
  if (!response.ok) throw await errorFrom(response, `Request to ${endpoint} failed`)
  if (response.status === 204) return null
  return response.json()
}

function json(method, body) {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}

// Multipart uploads bypass apiRequest: fetch must set its own boundary on the
// Content-Type header, so the auth header is attached by hand instead.
async function upload(endpoint, file, fallbackPrefix) {
  const form = new FormData()
  form.append('file', file)
  const token = sessionStorage.getItem('auth_token')
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    body: form,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!response.ok) throw await errorFrom(response, fallbackPrefix)
  return response.json()
}

export async function checkHealth() {
  return apiRequest('/health')
}

export async function getIncidents(filters = {}) {
  // Empty values are dropped so the URL never carries ?severity=&search=
  const params = Object.entries(filters)
    .filter(([, value]) => value !== '' && value != null)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')
  return apiRequest(params ? `/incidents?${params}` : '/incidents')
}

export async function getPlaces() {
  return apiRequest('/places')
}

export async function getStats() {
  return apiRequest('/incidents/stats')
}

export async function getIncident(id) {
  return apiRequest(`/incidents/${id}`)
}

export async function createIncident(incident) {
  return apiRequest('/incidents', json('POST', incident))
}

export async function updateIncidentStatus(id, status) {
  return apiRequest(`/incidents/${id}`, json('PATCH', { status }))
}

// Admin only; the backend enforces the role. Returns null on 204.
export async function deleteIncident(id) {
  return apiRequest(`/incidents/${id}`, { method: 'DELETE' })
}

export async function uploadAudio(incidentId, file) {
  return upload(`/incidents/${incidentId}/audio`, file, 'Audio upload failed')
}

export async function uploadImage(incidentId, file) {
  return upload(`/incidents/${incidentId}/image`, file, 'Image upload failed')
}

export async function reprocessIncident(id) {
  return apiRequest(`/incidents/${id}/reprocess`, { method: 'POST' })
}

export async function getAIStatus() {
  return apiRequest('/ai/status')
}

export async function getAnalyticsSummary() {
  return apiRequest('/incidents/analytics/summary')
}

export async function getTimeseries(days = 30) {
  return apiRequest(`/incidents/analytics/timeseries?days=${days}`)
}

export async function getRiskDistribution() {
  return apiRequest('/incidents/analytics/risk-distribution')
}

// Bypasses apiRequest because there is no token yet — this is the call that
// obtains one.
export async function loginUser(username, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, json('POST', { username, password }))
  if (!response.ok) throw await errorFrom(response, 'Login failed')
  return response.json()
}
