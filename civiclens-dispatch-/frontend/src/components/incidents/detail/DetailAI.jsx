import { Bot, Mic, FileImage, Headphones } from 'lucide-react'

import { SeverityChip } from '../../ui/Chip'
import { RiskBar } from '../../ui/RiskBar'
import { Field, SectionHeading } from './Field'

function Transcript({ incident }) {
  if (!incident.transcript) {
    return (
      <div className="rounded bg-raised border border-border p-3 flex items-start gap-2">
        <Mic size={13} className="text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-body text-ink-2">Transcription in progress…</p>
          <p className="text-caption text-ink-muted mt-0.5">This updates on its own when the pipeline finishes.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded bg-raised border border-border p-3">
      <div className="flex items-center gap-1.5 mb-2">
        <Mic size={12} className="text-ink-muted" aria-hidden="true" />
        <span className="text-label uppercase text-ink-muted">Transcript</span>
        <span className="text-label text-state-active">AI</span>
      </div>
      <blockquote className="text-body text-ink-2 border-l-2 border-border pl-3">
        {incident.transcript}
      </blockquote>
      <p className="text-caption text-ink-muted mt-2">Auto-transcribed — verify before acting.</p>
    </div>
  )
}

function Attachment({ icon: Icon, label, path }) {
  return (
    <Field label={label}>
      <span className="flex items-center gap-1.5 text-ink-2">
        <Icon size={12} className="text-ink-muted" aria-hidden="true" />
        {path.split('/').pop()}
      </span>
    </Field>
  )
}

export function DetailAI({ incident, riskPct }) {
  const hasAttachment = incident.audio_path || incident.image_path
  const caption = incident.image_caption
  const showCaption = caption && !caption.startsWith('[')

  return (
    <>
      <SectionHeading icon={Bot}>AI analysis</SectionHeading>

      <Field label="Severity" ai>
        {incident.severity
          ? <SeverityChip value={incident.severity} />
          : <span className="text-ink-muted">Not classified</span>}
      </Field>

      {riskPct != null && (
        <Field label="Risk score" ai><RiskBar score={riskPct} /></Field>
      )}

      {incident.summary && (
        <Field label="Summary" ai>
          <p className="text-ink-2 leading-relaxed">{incident.summary}</p>
        </Field>
      )}

      {showCaption && (
        <Field label="Image analysis" ai>
          <p className="text-ink-2">{caption}</p>
        </Field>
      )}

      {incident.audio_path && (
        <>
          <SectionHeading icon={Mic}>Audio</SectionHeading>
          <Transcript incident={incident} />
        </>
      )}

      {hasAttachment && (
        <>
          <SectionHeading icon={FileImage}>Attachments</SectionHeading>
          {incident.audio_path && (
            <Attachment icon={Headphones} label="Audio file" path={incident.audio_path} />
          )}
          {incident.image_path && (
            <Attachment icon={FileImage} label="Photo" path={incident.image_path} />
          )}
        </>
      )}
    </>
  )
}
