import { cn } from '../../lib/cn'

// Kept out of FormField.jsx so that module exports only a component — mixing
// the two breaks fast refresh.
export const INPUT_CLASS = cn(
  'w-full px-3 py-2 text-body rounded',
  'bg-raised border border-border',
  'text-ink placeholder:text-ink-muted',
  'focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30',
  'transition-colors',
)
