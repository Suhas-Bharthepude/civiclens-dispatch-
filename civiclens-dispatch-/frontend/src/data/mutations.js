import { useMutation, useQueryClient } from '@tanstack/react-query'

import {
  createIncident,
  updateIncidentStatus,
  deleteIncident,
  reprocessIncident,
  uploadAudio,
  uploadImage,
} from '../api/client'
import { keys } from './keys'

function patchLists(queryClient, updater) {
  queryClient.setQueriesData({ queryKey: ['incidents'] }, (list) =>
    Array.isArray(list) ? updater(list) : list,
  )
}

// The status control used to repaint optimistically in the detail panel and
// hand-roll its own rollback through a callback prop. Owning it here means
// every cached list moves together, and rolls back together on failure.
export function useUpdateStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => updateIncidentStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['incidents'] })
      const previous = queryClient.getQueriesData({ queryKey: ['incidents'] })
      patchLists(queryClient, (list) =>
        list.map((i) => (i.id === id ? { ...i, status } : i)),
      )
      const previousDetail = queryClient.getQueryData(keys.incident(id))
      if (previousDetail) {
        queryClient.setQueryData(keys.incident(id), { ...previousDetail, status })
      }
      return { previous, previousDetail, id }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: keys.stats }),
    onError: (_err, _vars, context) => {
      context?.previous?.forEach(([key, list]) => queryClient.setQueryData(key, list))
      if (context?.previousDetail) {
        queryClient.setQueryData(keys.incident(context.id), context.previousDetail)
      }
    },
  })
}

export function useDeleteIncident() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id) => deleteIncident(id),
    onSuccess: (_data, id) => {
      patchLists(queryClient, (list) => list.filter((i) => i.id !== id))
      queryClient.removeQueries({ queryKey: keys.incident(id) })
      queryClient.invalidateQueries({ queryKey: keys.stats })
    },
  })
}

export function useReprocessIncident() {
  return useMutation({
    mutationFn: (id) => reprocessIncident(id),
  })
}

// Attachments are part of creating an incident, so they belong inside the
// mutation: the cache is then invalidated once, after the last upload, rather
// than showing a row that briefly claims to have no audio.
//
// Upload failures are logged and swallowed to preserve the existing behaviour —
// the incident itself is already saved and losing it would be worse. Surfacing
// them properly is a phase 5 concern.
export function useCreateIncident() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ data, audioFile, imageFile }) => {
      const incident = await createIncident(data)
      if (audioFile) {
        try { await uploadAudio(incident.id, audioFile) }
        catch (err) { console.error('Audio upload failed:', err) }
      }
      if (imageFile) {
        try { await uploadImage(incident.id, imageFile) }
        catch (err) { console.error('Image upload failed:', err) }
      }
      return incident
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
      queryClient.invalidateQueries({ queryKey: keys.stats })
    },
  })
}
