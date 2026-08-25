import { MapPin, Clock } from 'lucide-react'

import { Field } from './Field'

function formatDate(value) {
  if (!value) return 'Unknown'
  return new Date(value).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  })
}

// What the caller reported, as opposed to what the pipeline inferred.
export function DetailFacts({ incident }) {
  return (
    <>
      <Field label="Description">{incident.description}</Field>

      <Field label="Location">
        <span className="flex items-center gap-1.5">
          <MapPin size={12} className="text-ink-muted shrink-0" aria-hidden="true" />
          {incident.location || 'Not specified'}
        </span>
      </Field>

      <Field label="Reported by">
        <span className="capitalize">{incident.source || 'Unknown'}</span>
      </Field>

      <Field label="Reported at">
        <span className="flex items-center gap-1.5">
          <Clock size={12} className="text-ink-muted shrink-0" aria-hidden="true" />
          {formatDate(incident.created_at)}
        </span>
      </Field>
    </>
  )
}
