import { cn } from '../../lib/cn'

export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        'rounded bg-raised animate-pulse',
        className,
      )}
      {...props}
    />
  )
}
