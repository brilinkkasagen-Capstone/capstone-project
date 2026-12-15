'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Toaster } from 'sonner'
import { ImpersonationBanner } from '@/components/common/ImpersonationBanner'
import { OfflineManager } from '@/components/pwa/OfflineManager'
import { hydrateQueryCache, startQueryCachePersistence } from '@/lib/offline/queryCache'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: (count: number) => (typeof navigator === 'undefined' || navigator.onLine) && count < 2,
          },
        },
      })
  )

  useEffect(() => {
    hydrateQueryCache(queryClient)
    return startQueryCachePersistence(queryClient)
  }, [queryClient])

  return (
    <QueryClientProvider client={queryClient}>
      <ImpersonationBanner />
      <OfflineManager />
      {children}
      <Toaster
        position="top-right"
        richColors
        theme="dark"
        toastOptions={{
          style: {
            background: 'var(--color-ink)',
            border: '1px solid var(--color-brand-dark)',
            color: 'var(--color-brand-cream-light)',
          },
        }}
      />
    </QueryClientProvider>
  )
}
