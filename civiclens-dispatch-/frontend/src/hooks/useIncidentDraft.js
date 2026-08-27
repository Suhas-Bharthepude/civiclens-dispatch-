import { useState } from 'react'

const EMPTY = { source: '', description: '', location: '', map_x: null, map_y: null }

function clearFileInput(id) {
  const el = document.getElementById(id)
  if (el) el.value = ''
}

/* Owns the in-progress report: the text fields, the attachments, and the
   chosen place. The place is kept whole rather than only its name so the
   field hint can show its district and pin. */
export function useIncidentDraft() {
  const [form, setForm] = useState(EMPTY)
  const [place, setPlace] = useState(null)
  const [audioFile, setAudioFile] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  // Bumped on reset to remount the picker, clearing the text it owns.
  const [pickerKey, setPickerKey] = useState(0)

  const update = (event) =>
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))

  // Location and coordinates move together — they are one fact about the
  // incident, and letting them drift apart is what would put a pin in the
  // wrong place. Clearing the place clears both.
  const selectPlace = (chosen) => {
    setPlace(chosen)
    setForm((prev) => ({
      ...prev,
      location: chosen?.name ?? '',
      map_x: chosen?.x ?? null,
      map_y: chosen?.y ?? null,
    }))
  }

  const reset = () => {
    setForm(EMPTY)
    setPlace(null)
    setAudioFile(null)
    setImageFile(null)
    setPickerKey((n) => n + 1)
    clearFileInput('audio')
    clearFileInput('image')
  }

  return {
    form, place, pickerKey,
    audioFile, setAudioFile,
    imageFile, setImageFile,
    update, selectPlace, reset, clearFileInput,
  }
}
