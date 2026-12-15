import Dexie, { type EntityTable } from 'dexie'
import type { TransactionInput } from '@/lib/validations/pos'

export interface OfflineTransaction {
  id?: number
  idempotencyKey: string
  payload: TransactionInput
  createdAt: Date
  retryCount: number
  status: 'pending' | 'failed'
  error?: string
}

class BRILinkPOSDB extends Dexie {
  offlineTransactions!: EntityTable<OfflineTransaction, 'id'>

  constructor() {
    super('brilink-pos-db')
    this.version(1).stores({
      offlineTransactions: '++id, status, createdAt',
    })
    this.version(2).stores({
      offlineTransactions: '++id, status, createdAt, idempotencyKey',
    })
  }
}

export const db = new BRILinkPOSDB()

export async function addOfflineTransaction(payload: TransactionInput) {
  // Kunci idempotensi yang sama tidak boleh antre dua kali
  const existing = await db.offlineTransactions.where('idempotencyKey').equals(payload.idempotencyKey).first()
  if (existing?.id) return existing.id
  return db.offlineTransactions.add({
    idempotencyKey: payload.idempotencyKey,
    payload,
    createdAt: new Date(),
    retryCount: 0,
    status: 'pending',
  })
}

export async function getPendingTransactions() {
  return db.offlineTransactions.where('status').equals('pending').sortBy('createdAt')
}

export async function getFailedTransactions() {
  return db.offlineTransactions.where('status').equals('failed').sortBy('createdAt')
}

export async function countQueued() {
  const [pending, failed] = await Promise.all([
    db.offlineTransactions.where('status').equals('pending').count(),
    db.offlineTransactions.where('status').equals('failed').count(),
  ])
  return { pending, failed }
}

export async function removeOfflineTransaction(id: number) {
  return db.offlineTransactions.delete(id)
}

export async function markTransactionFailed(id: number, error: string) {
  const current = await db.offlineTransactions.get(id)
  return db.offlineTransactions.update(id, {
    status: 'failed',
    error,
    retryCount: (current?.retryCount ?? 0) + 1,
  })
}

export async function clearOfflineQueue() {
  return db.offlineTransactions.clear()
}

export async function retryFailedTransactions() {
  return db.offlineTransactions.where('status').equals('failed').modify({ status: 'pending', error: undefined })
}
