import { createContext, useContext } from 'react'

// Split from the provider so the module exports only a hook and a context:
// a file that mixes components with other exports breaks fast refresh.
export const StreamContext = createContext(false)

export function useStreamConnected() {
  return useContext(StreamContext)
}
