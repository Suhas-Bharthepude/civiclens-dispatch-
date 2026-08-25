import { Mic, Image, MapPin } from 'lucide-react'

import { cn } from '../../lib/cn'
import { FormField } from './FormField'
import { INPUT_CLASS } from './fieldStyles'
import { FileDropZone } from './FileDropZone'

const SOURCES = [
  { value: 'citizen', label: 'Citizen' },
  { value: 'police', label: 'Police' },
  { value: 'dispatcher', label: 'Dispatcher' },
  { value: 'sensor', label: 'Automated Sensor' },
  { value: 'other', label: 'Other' },
]

export const MIN_DESCRIPTION = 10

function descriptionHint(length) {
  if (length === 0) return `Minimum ${MIN_DESCRIPTION} characters required`
  if (length < MIN_DESCRIPTION) {
    const short = MIN_DESCRIPTION - length
    return `${short} more character${short !== 1 ? 's' : ''} needed`
  }
  return `${length} characters`
}

export function IncidentFields({ form, onChange, audio, image }) {
  const descLen = form.description.length

  return (
    <>
      <FormField id="source" label="Report source" required>
        <select id="source" name="source" value={form.source} onChange={onChange} required className={INPUT_CLASS}>
          <option value="">— Select source —</option>
          {SOURCES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </FormField>

      <FormField id="description" label="Incident description" required hint={descriptionHint(descLen)}>
        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={onChange}
          rows={4}
          placeholder="Describe what happened in detail…"
          required
          className={cn(INPUT_CLASS, 'resize-none', descLen > 0 && descLen < MIN_DESCRIPTION && 'border-sev-high/60')}
        />
      </FormField>

      <FormField
        id="location"
        label="Location"
        required
        hint={<span className="flex items-center gap-1"><MapPin size={11} aria-hidden="true" />Street address, landmarks, or intersections</span>}
      >
        <input
          type="text" id="location" name="location" value={form.location} onChange={onChange}
          placeholder="123 Main Street, City, State" required className={INPUT_CLASS}
        />
      </FormField>

      <FormField id="audio" label="Audio recording">
        <FileDropZone
          id="audio" name="audio" accept="audio/*" file={audio.file} icon={Mic}
          onChange={audio.onChange} onClear={audio.onClear}
          placeholder="Attach audio file…" hint="WAV, MP3, M4A — max 10 MB"
        />
      </FormField>

      <FormField id="image" label="Photo">
        <FileDropZone
          id="image" name="image" accept="image/*" file={image.file} icon={Image}
          onChange={image.onChange} onClear={image.onClear}
          placeholder="Attach photo…" hint="JPG, PNG, HEIC — max 10 MB"
        />
      </FormField>
    </>
  )
}
