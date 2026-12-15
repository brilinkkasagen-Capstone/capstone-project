'use client'

import { processTransactionAction } from '@/lib/actions/pos'
import {
  getPendingTransactions,
  removeOfflineTransaction,
  markTransactionFailed,
} from '@/lib/db/dexie'

export const QUEUE_EVENT = 'pos-offline-queue-changed'

export function notifyQueueChanged() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(QUEUE_EVENT))
}

// Pesan error yang berarti server/jaringan bermasalah sementara (bukan penolakan bisnis): coba lagi nanti
const TRANSIENT = /fetch failed|network|timeout|timed out|ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|\b50[234]\b|sesi.*berakhir|tidak terautentikasi|JWT/i

let running = false

export interface SyncResult {
  synced: number
  failed: number
  remaining: number
  skipped?: boolean
}

/** Kirim transaksi antrean satu per satu, berurutan. Berhenti bila jaringan putus. */
export async function syncPendingTransactions(): Promise<SyncResult> {
  if (running) return { synced: 0, failed: 0, remaining: 0, skipped: true }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { synced: 0, failed: 0, remaining: (await getPendingTransactions()).length, skipped: true }
  }
  running = true
  let synced = 0
  let failed = 0
  try {
    const pending = await getPendingTransactions()
    for (const item of pending) {
      if (item.id === undefined) continue
      try {
        const result = await processTransactionAction(item.payload)
        if (result.success) {
          await removeOfflineTransaction(item.id)
          synced++
        } else if (TRANSIENT.test(result.error ?? '')) {
          break
        } else {
          // Ditolak server (saldo kurang, shift tutup, dll): jangan dicoba ulang terus
          await markTransactionFailed(item.id, result.error ?? 'Ditolak server')
          failed++
        }
      } catch {
        // Gagal jaringan/sesi: hentikan, coba lagi nanti. Kunci idempotensi menjaga dari duplikat.
        break
      }
    }
  } finally {
    running = false
    notifyQueueChanged()
  }
  return { synced, failed, remaining: (await getPendingTransactions()).length }
}
