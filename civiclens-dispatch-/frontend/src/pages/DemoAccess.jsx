import { cn } from '../lib/cn'

import { DEMO_ROLES } from './demoAccounts'

/* This is the first screen anyone opens on the public demo, so the fact that
   the credentials are already filled in has to be legible at a glance rather
   than discovered by inspecting the inputs. */

export function DemoAccess({ username, onSelect, disabled }) {
  const active = DEMO_ROLES.find((r) => r.username === username) ?? DEMO_ROLES[0]

  return (
    <div className="rounded border border-accent/40 bg-accent/5 px-3 py-2.5 flex flex-col gap-2">
      <div>
        <p className="text-body text-ink font-semibold">Public demo — credentials are filled in</p>
        <p className="text-caption text-ink-2 mt-0.5">Pick a role and press Sign in. Nothing to type.</p>
      </div>

      <div className="flex gap-1.5" role="group" aria-label="Demo role">
        {DEMO_ROLES.map((role) => {
          const selected = role.username === active.username
          return (
            <button
              key={role.username}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onSelect(role.username)}
              className={cn(
                'flex-1 h-7 rounded text-caption font-medium transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                'focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                'disabled:opacity-50 disabled:pointer-events-none',
                selected
                  ? 'bg-accent text-accent-ink'
                  : 'bg-raised text-ink-2 border border-border hover:text-ink',
              )}
            >
              {role.label}
            </button>
          )
        })}
      </div>

      <p className="text-caption text-ink-muted">{active.blurb}</p>
    </div>
  )
}
