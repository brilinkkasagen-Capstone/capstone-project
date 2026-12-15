'use client'

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { countQueued, retryFailedTransactions } from '@/lib/db/dexie'
import { QUEUE_EVENT, syncPendingTransactions } from '@/lib/offline/sync'

/** Mendaftarkan service worker, mengirim antrean saat online, dan menampilkan status offline. */
export function OfflineManager() {
  const queryClient = useQueryClient()
  const [online, setOnline] = useState(true)
  const [counts, setCounts] = useState({ pending: 0, failed: 0 })

  const refreshCounts = useCallback(async () => {
    try {
      setCounts(await countQueued())
    } catch {
      /* IndexedDB tidak tersedia */
    }
  }, [])

  const runSync = useCallback(async () => {
    const res = await syncPendingTransactions()
    if (res.synced > 0) {
      toast.success(`${res.synced} transaksi offline berhasil dikirim.`)
      queryClient.invalidateQueries({ queryKey: ['shift'] })
      queryClient.invalidateQueries({ queryKey: ['transactions'] })
      queryClient.invalidateQueries({ queryKey: ['transactions-history'] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    }
    if (res.failed > 0) {
      toast.error(`${res.failed} transaksi offline ditolak server. Periksa saldo dan shift, lalu catat ulang.`)
    }
    refreshCounts()
  }, [queryClient, refreshCounts])

  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOnline(navigator.onLine)
    refreshCounts()
    runSync()

    const goOnline = () => {
      setOnline(true)
      runSync()
    }
    const goOffline = () => setOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    window.addEventListener(QUEUE_EVENT, refreshCounts)
    const interval = setInterval(() => {
      if (navigator.onLine) runSync()
    }, 30000)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
      window.removeEventListener(QUEUE_EVENT, refreshCounts)
      clearInterval(interval)
    }
  }, [refreshCounts, runSync])

  if (online && counts.pending === 0 && counts.failed === 0) return null

  const parts: string[] = []
  if (!online) parts.push('Offline: transaksi disimpan di perangkat')
  if (counts.pending > 0) parts.push(`${counts.pending} menunggu dikirim`)
  if (counts.failed > 0) parts.push(`${counts.failed} ditolak server`)

  return (
    <div
      role="status"
      className={`fixed bottom-3 left-1/2 z-[100] -translate-x-1/2 rounded-xl px-4 py-2 text-sm font-semibold shadow-lg ${
        !online ? 'bg-amber-500 text-white' : counts.failed > 0 ? 'bg-rose-600 text-white' : 'bg-slate-700 text-white'
      }`}
    >
      {parts.join(' · ')}
      {online && counts.pending > 0 && (
        <button className="ml-3 underline" onClick={runSync}>
          Kirim sekarang
        </button>
      )}
      {online && counts.failed > 0 && (
        <button
          className="ml-3 underline"
          onClick={async () => {
            await retryFailedTransactions()
            runSync()
          }}
        >
          Coba lagi
        </button>
      )}
    </div>
  )
}
