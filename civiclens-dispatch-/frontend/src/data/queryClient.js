import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Long enough that two components mounting in the same frame share one
      // request, short enough that a console left open still feels current.
      staleTime: 10_000,
      retry: 1,
      refetchOnWindowFocus: true,
    },
  },
})
