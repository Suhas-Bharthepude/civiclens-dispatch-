import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/cn'

// The accent is deliberately neutral, not a brand hue: severity already owns
// amber and red, and an action button tinted like a severity chip is a misread
// waiting to happen. Colour in this app means state, never affordance.
const variants = {
  primary:   'bg-accent text-accent-ink hover:brightness-110',
  secondary: 'bg-raised text-ink border border-border hover:border-border-strong',
  ghost:     'text-ink-2 hover:text-ink hover:bg-raised',
  danger:    'text-sev-high border border-sev-high/40 hover:bg-sev-high/10',
}

const sizes = {
  sm: 'h-6 px-2 text-caption gap-1',
  md: 'h-7 px-3 text-body gap-1.5',
  lg: 'h-9 px-4 text-body gap-2',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  children,
  className,
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center rounded font-medium whitespace-nowrap',
        'transition-colors duration-100',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 size={13} className="animate-spin shrink-0" aria-hidden="true" />
      ) : Icon ? (
        <Icon size={13} className="shrink-0" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  )
}
