import { useState } from 'react'
import { Send, RotateCcw, TriangleAlert, X } from 'lucide-react'

import { useCreateIncident, useRetryAttachments } from '../../data/mutations'
import { useIncidentDraft } from '../../hooks/useIncidentDraft'
import { Button } from '../ui/Button'
import { IncidentFields, MIN_DESCRIPTION } from './IncidentFields'
import { PartialUploadNotice } from './PartialUploadNotice'

function SubmitIncidentForm({ onSubmitted }) {
  const create = useCreateIncident()
  const retry = useRetryAttachments()

  const {
    form, place, pickerKey,
    audioFile, setAudioFile,
    imageFile, setImageFile,
    update, selectPlace, reset, clearFileInput,
  } = useIncidentDraft()

  const [error, setError] = useState(null)
  // Set only when the incident was created but an attachment did not upload.
  const [partial, setPartial] = useState(null)

  function validate() {
    if (!form.source) return 'Please select a report source'
    if (form.description.length < MIN_DESCRIPTION) return `Description must be at least ${MIN_DESCRIPTION} characters`
    // Guarding on the coordinates rather than the text: the text can be
    // anything the user typed, but these are only ever set by choosing.
    if (form.map_x == null || form.map_y == null) return 'Choose a location from the list'
    return null
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const invalid = validate()
    setError(invalid)
    if (invalid) return

    try {
      const { incident, failures } = await create.mutateAsync({ data: form, audioFile, imageFile })
      if (failures.length > 0) {
        setPartial({ incident, failures })
        return
      }
      onSubmitted?.()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleRetry() {
    const failed = new Set(partial.failures.map((f) => f.kind))
    const failures = await retry.mutateAsync({
      incidentId: partial.incident.id,
      audioFile: failed.has('audio') ? audioFile : null,
      imageFile: failed.has('photo') ? imageFile : null,
    })
    if (failures.length === 0) onSubmitted?.()
    else setPartial((prev) => ({ ...prev, failures }))
  }

  if (partial) {
    return (
      <PartialUploadNotice
        incident={partial.incident}
        failures={partial.failures}
        retrying={retry.isPending}
        onRetry={handleRetry}
        onDone={onSubmitted}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-6 py-5">
      {error && (
        <div role="alert" className="flex items-start gap-2 px-3 py-2.5 rounded border border-sev-high/40 text-sev-high text-body">
          <TriangleAlert size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Dismiss error" className="shrink-0 hover:opacity-70">
            <X size={13} />
          </button>
        </div>
      )}

      <IncidentFields
        form={form}
        pickerKey={pickerKey}
        onChange={update}
        place={place}
        onPlaceSelect={selectPlace}
        audio={{
          file: audioFile,
          onChange: (e) => setAudioFile(e.target.files[0] || null),
          onClear: () => { setAudioFile(null); clearFileInput('audio') },
        }}
        image={{
          file: imageFile,
          onChange: (e) => setImageFile(e.target.files[0] || null),
          onClear: () => { setImageFile(null); clearFileInput('image') },
        }}
      />

      <div className="flex gap-2 pt-1">
        <Button type="submit" variant="primary" size="lg" icon={Send} loading={create.isPending} className="flex-1">
          {create.isPending ? 'Submitting…' : 'Submit incident'}
        </Button>
        <Button type="button" variant="ghost" size="lg" icon={RotateCcw} onClick={reset} disabled={create.isPending}>
          Reset
        </Button>
      </div>

      <p className="text-caption text-ink-muted leading-relaxed">
        Audio and images are AI-processed after submission. Your report will be reviewed by dispatchers.
      </p>
    </form>
  )
}

export default SubmitIncidentForm
