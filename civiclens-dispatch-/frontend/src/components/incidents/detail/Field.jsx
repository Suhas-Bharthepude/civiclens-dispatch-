// Shared layout primitives for the panel. `ai` marks a value the pipeline
// produced rather than something the caller reported — a dispatcher acting on
// it needs to know which is which.
export function Field({ label, ai = false, children }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-label uppercase text-ink-muted flex items-center gap-1.5">
        {label}
        {ai && <span className="text-state-active normal-case tracking-normal">AI</span>}
      </span>
      <div className="text-body text-ink">{children}</div>
    </div>
  )
}

export function SectionHeading({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 pt-3 mt-1 border-t border-border">
      <Icon size={12} className="text-ink-muted shrink-0" aria-hidden="true" />
      <span className="text-label uppercase text-ink-muted">{children}</span>
    </div>
  )
}
