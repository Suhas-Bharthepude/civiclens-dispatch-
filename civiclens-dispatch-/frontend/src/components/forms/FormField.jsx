export function FormField({ id, label, required, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-label uppercase text-ink-muted">
        {label}
        {required && <span className="text-sev-high ml-0.5" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && <p className="text-caption text-ink-muted">{hint}</p>}
    </div>
  )
}
