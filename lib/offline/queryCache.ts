'use client'

import type { QueryClient } from '@tanstack/react-query'

// Data baca yang disimpan di perangkat agar layar kasir tetap terisi saat offline.
const STORAGE_KEY = 'pos-offline-query-cache-v1'
const PERSIST_ROOTS = new Set(['shift', 'accounts', 'pos-services'])

function shouldPersist(queryKey: readonly unknown[]) {
  if (!PERSIST_ROOTS.has(String(queryKey[0]))) return false
  // ringkasan shift berubah terus dan tidak dibutuhkan offline
  return !(queryKey[0] === 'shift' && queryKey[1] === 'summary')
}

export function hydrateQueryCache(client: QueryClient) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    const entries = JSON.parse(raw) as Array<{ key: unknown[]; data: unknown }>
    for (const e of entries) {
      if (!client.getQueryData(e.key)) client.setQueryData(e.key, e.data)
    }
  } catch {
    /* cache rusak: abaikan */
  }
}

export function startQueryCachePersistence(client: QueryClient) {
  let timer: ReturnType<typeof setTimeout> | null = null
  const save = () => {
    try {
      const isEmpty = (d: unknown) => d == null || (Array.isArray(d) && d.length === 0)
      let previous: Array<{ key: unknown[]; data: unknown }> = []
      try {
        previous = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      } catch {
        /* abaikan */
      }
      const entries = client
        .getQueryCache()
        .getAll()
        .filter((q) => q.state.status === 'success' && q.state.data !== undefined && shouldPersist(q.queryKey))
        .map((q) => {
          let data = q.state.data
          // Jangan timpa data terakhir yang baik dengan hasil kosong (mis. server sedang bermasalah)
          if (isEmpty(data)) {
            const old = previous.find((e) => JSON.stringify(e.key) === JSON.stringify(q.queryKey))
            if (old && !isEmpty(old.data)) data = old.data
          }
          return { key: q.queryKey as unknown[], data }
        })
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    } catch {
      /* penyimpanan penuh: abaikan */
    }
  }
  return client.getQueryCache().subscribe(() => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(save, 500)
  })
}

export const OFFLINE_STORAGE_KEYS = [STORAGE_KEY, 'pos-cached-profile-v1']

export async function clearOfflineData() {
  try {
    OFFLINE_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k))
    // Antrean transaksi sengaja TIDAK dihapus: isinya catatan uang yang belum terkirim.
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration()
      reg?.active?.postMessage({ type: 'CLEAR_CACHES' })
    }
  } catch {
    /* abaikan */
  }
}
