import { X } from 'lucide-react'

import { cn } from '../../lib/cn'

export function FileDropZone({ id, name, accept, file, onClear, onChange, icon: Icon, placeholder, hint }) {
  return (
    <div className="flex flex-col gap-1.5">
      {file ? (
        <div className="flex items-center gap-2 px-3 py-2 rounded bg-raised border border-border">
          <Icon size={14} className="text-accent shrink-0" aria-hidden="true" />
          <span className="text-body text-ink flex-1 truncate">{file.name}</span>
          <span className="text-caption text-ink-muted whitespace-nowrap">
            {(file.size / 1024).toFixed(1)} KB
          </span>
          <button
            type="button"
            onClick={onClear}
            aria-label={`Remove ${file.name}`}
            className="text-ink-muted hover:text-ink transition-colors p-0.5 rounded"
          >
            <X size={13} />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded cursor-pointer',
            'bg-raised border border-dashed border-border',
            'text-ink-muted hover:border-accent hover:text-ink-2 transition-colors',
          )}
        >
          <Icon size={14} className="shrink-0" aria-hidden="true" />
          <span className="text-body">{placeholder}</span>
          <input id={id} name={name} type="file" accept={accept} onChange={onChange} className="sr-only" />
        </label>
      )}
      {hint && <p className="text-caption text-ink-muted">{hint}</p>}
    </div>
  )
}
