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

// An attachment failing is not the same as the report failing, and the two
// must not be reported as one outcome. The incident is already saved by this
// point; losing it because a photo did not upload would be worse. So each
// upload is attempted independently and its failure is returned rather than
// thrown, letting the caller say what actually happened.
async function uploadAttachments(incidentId, { audioFile, imageFile }) {
  const failures = []
  if (audioFile) {
    try {
      await uploadAudio(incidentId, audioFile)
    } catch (err) {
      failures.push({ kind: 'audio', name: audioFile.name, message: err.message })
    }
  }
  if (imageFile) {
    try {
      await uploadImage(incidentId, imageFile)
    } catch (err) {
      failures.push({ kind: 'photo', name: imageFile.name, message: err.message })
    }
  }
  return failures
}

// Attachments belong inside the mutation so the cache is invalidated once,
// after the last upload, rather than showing a row that briefly claims to have
// no audio. Resolves to the incident plus whatever failed to attach.
export function useCreateIncident() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ data, audioFile, imageFile }) => {
      const incident = await createIncident(data)
      const failures = await uploadAttachments(incident.id, { audioFile, imageFile })
      return { incident, failures }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
      queryClient.invalidateQueries({ queryKey: keys.stats })
    },
  })
}

// Retries only the attachments that failed, against the incident that already
// exists. Without this the only way to attach the file would be to file the
// report a second time, and duplicate incidents cost dispatcher attention at
// exactly the moment it is scarcest.
export function useRetryAttachments() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ incidentId, audioFile, imageFile }) =>
      uploadAttachments(incidentId, { audioFile, imageFile }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] })
    },
  })
}
