'use client'

import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Create a client with memory optimization
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000, // 2 minutes - reduced for memory
      gcTime: 5 * 60 * 1000, // 5 minutes - reduced for memory
      retry: 2, // reduced retries
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000), // reduced max delay
      refetchOnWindowFocus: false,
      refetchOnMount: false, // disabled to reduce API calls
      refetchOnReconnect: false, // disabled to reduce API calls
      refetchInterval: false, // disabled automatic refetching
      refetchIntervalInBackground: false,
    },
    mutations: {
      retry: 1,
      retryDelay: 1000,
    },
  },
})

interface QueryProviderProps {
  children: React.ReactNode
}

export default function QueryProvider({ children }: QueryProviderProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}

export { queryClient }