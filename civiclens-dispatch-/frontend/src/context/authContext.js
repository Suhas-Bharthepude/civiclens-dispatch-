import { createContext, useContext } from 'react'

// Split from the provider so this module exports only a context and a hook:
// a file that mixes components with other exports breaks fast refresh.
export const AuthContext = createContext(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be called inside <AuthProvider>')
  return ctx
}
