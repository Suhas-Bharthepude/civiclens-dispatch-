import { TriangleAlert, Paperclip } from 'lucide-react'

import { Button } from '../ui/Button'

const ref = (id) => `#${String(id).padStart(4, '0')}`

/* Shown when the incident was filed but an attachment did not upload.
   Previously this path logged to the console and told the reporter their
   submission succeeded, so a caller could file a report, have the audio
   silently not attach, and never know.

   This offers a retry rather than only a warning. A warning alone leaves one
   recourse — file the report again to get the file attached — and duplicate
   incidents cost dispatcher attention exactly when it is scarcest. The form
   underneath is replaced rather than re-enabled for the same reason: the
   report exists, and resubmitting must not be the obvious next move. */
export function PartialUploadNotice({ incident, failures, retrying, onRetry, onDone }) {
  return (
    <div className="flex flex-col gap-4 px-6 py-5">
      <div className="flex items-start gap-2 px-3 py-2.5 rounded border border-sev-medium/40 text-sev-medium">
        <TriangleAlert size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1">
          <p className="text-body font-semibold">Report filed — attachment did not upload</p>
          <p className="text-caption mt-0.5">
            Incident {ref(incident.id)} is with dispatchers. The file below is not attached to it yet.
          </p>
        </div>
      </div>

      <ul className="flex flex-col gap-2">
        {failures.map((failure) => (
          <li
            key={failure.kind}
            className="flex items-start gap-2 px-3 py-2 rounded bg-raised border border-border"
          >
            <Paperclip size={13} className="text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-body text-ink truncate">{failure.name}</p>
              <p className="text-caption text-ink-muted">
                {failure.kind === 'audio' ? 'Audio' : 'Photo'} — {failure.message}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2">
        <Button variant="primary" loading={retrying} onClick={onRetry}>
          Retry upload
        </Button>
        <Button variant="ghost" onClick={onDone} disabled={retrying}>
          Continue without it
        </Button>
      </div>

      <p className="text-caption text-ink-muted leading-relaxed">
        The report itself is not affected. You can also attach the file later by
        reprocessing the incident from the dispatch console.
      </p>
    </div>
  )
}
