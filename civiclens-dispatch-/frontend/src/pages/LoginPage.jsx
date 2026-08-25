import { useState } from 'react'
import { Siren, TriangleAlert } from 'lucide-react'

import { useAuth } from '../context/authContext'
import { Button } from '../components/ui/Button'
import { INPUT_CLASS } from '../components/forms/fieldStyles'
import { DemoAccess } from './DemoAccess'
import { DEMO_ROLES, DEMO_PASSWORD } from './demoAccounts'

function Field({ id, label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-label uppercase text-ink-muted">{label}</label>
      {children}
    </div>
  )
}

const LoginPage = () => {
  const [username, setUsername] = useState(DEMO_ROLES[0].username)
  const [password, setPassword] = useState(DEMO_PASSWORD)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()

  // Switching demo role swaps the username; both seeded accounts share a
  // password, so the form stays ready to submit either way.
  const selectRole = (name) => {
    setUsername(name)
    setPassword(DEMO_PASSWORD)
    setError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setError('Username and password are required')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await login(username.trim(), password)
    } catch (err) {
      setError(err.message || 'Sign in failed — check your credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="bg-surface border border-border rounded p-7 flex flex-col gap-5">

          <div className="flex flex-col items-center gap-3">
            <div className="w-11 h-11 rounded bg-accent flex items-center justify-center">
              <Siren size={22} className="text-accent-ink" aria-hidden="true" />
            </div>
            <div className="text-center">
              <h1 className="text-heading text-ink">CivicLens Dispatch</h1>
              <p className="text-caption text-ink-muted mt-0.5">AI-assisted incident triage</p>
            </div>
          </div>

          <DemoAccess username={username} onSelect={selectRole} disabled={loading} />

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 px-3 py-2 rounded border border-sev-high/40 text-sev-high text-body"
              >
                <TriangleAlert size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <Field id="username" label="Username">
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                // The credentials are pre-filled, so landing here with the
                // field focused means Enter alone signs in.
                autoFocus
                disabled={loading}
                className={INPUT_CLASS}
              />
            </Field>

            <Field id="password" label="Password">
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                disabled={loading}
                className={INPUT_CLASS}
              />
            </Field>

            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full mt-1">
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="text-caption text-ink-muted text-center">
            For life-threatening emergencies always call 911
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
