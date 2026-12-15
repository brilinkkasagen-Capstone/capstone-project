'use client'

import { Glyph } from '@/components/common/Glyph'
import { TrendingUp, TrendingDown } from 'lucide-react'
import type { TransactionItem, TransactionStatus } from '@/lib/types/transaction'
import { formatRupiah, formatDateTime } from '@/lib/utils/format'
import { ReceiptActions } from './ReceiptActions'

// ── Status config ─────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<TransactionStatus, {
  label: string
  borderColor: string
  bgColor: string
  badgeClass: string
  dotClass: string
}> = {
  SUCCESS: {
    label: 'Sukses',
    borderColor: 'border-l-emerald-500',
    bgColor: 'bg-white',
    badgeClass: 'badge-success',
    dotClass: 'live-dot-green',
  },
  FAILED: {
    label: 'Gagal',
    borderColor: 'border-l-rose-500',
    bgColor: 'bg-white',
    badgeClass: 'badge-danger',
    dotClass: 'live-dot-red',
  },
  PENDING: {
    label: 'Pending',
    borderColor: 'border-l-amber-400',
    bgColor: 'bg-white',
    badgeClass: 'badge-warning',
    dotClass: 'live-dot-amber',
  },
}

const SERVICE_COLOR: Record<string, string> = {
  TARIK_TUNAI: 'bg-brand-dark/15 text-brand-dark border-brand-dark/20',
  SETOR_TUNAI: 'bg-brand-cream text-brand-dark border-brand-beige',
  TRANSFER: 'bg-brand-dark text-white border-brand-dark',
  PPOB: 'bg-brand-terracotta/15 text-brand-terracotta border-brand-terracotta/25',
  PULSA: 'bg-brand-beige text-brand-dark border-brand-beige',
}

function DeltaRow({ label, value }: { label: string; value: number }) {
  if (value === 0) return null
  const isPos = value >= 0
  return (
    <div className="flex items-center justify-between">
      <span className="text-[12px] text-brand-charcoal/60">{label}</span>
      <span className={`inline-flex items-center gap-1 text-[13px] font-bold tabular-nums ${isPos ? 'text-emerald-700' : 'text-rose-700'}`}>
        {isPos ? <TrendingUp className="w-3 h-3 shrink-0" /> : <TrendingDown className="w-3 h-3 shrink-0" />}
        {isPos ? '+' : ''}{formatRupiah(value)}
      </span>
    </div>
  )
}

// ── Mobile Empty State ────────────────────────────────────────────────────────

function MobileEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-16 h-16 rounded-2xl bg-brand-cream flex items-center justify-center">
        <svg className="w-8 h-8 text-brand-bluegray" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-brand-charcoal font-semibold text-[14px]">Tidak ada transaksi</p>
        <p className="text-brand-charcoal/50 text-[13px] mt-0.5">Coba ubah filter atau rentang waktu</p>
      </div>
    </div>
  )
}

// ── Single Mobile Card ────────────────────────────────────────────────────────

function TransactionCard({ tx }: { tx: TransactionItem }) {
  const cfg = STATUS_CONFIG[tx.status]
  const serviceColorClass = SERVICE_COLOR[tx.serviceCategory] ?? 'bg-brand-cream/60 text-brand-charcoal border-brand-beige'

  return (
    <div
      className={`relative rounded-xl border border-brand-beige border-l-4 ${cfg.borderColor} bg-surface shadow-xs overflow-hidden active:scale-[0.99] transition-transform`}
    >
      {/* Card Top Row */}
      <div className="flex items-start justify-between gap-3 p-4 pb-3">
        <div className="flex-1 min-w-0">
          {/* Service Label */}
          <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border mb-2 ${serviceColorClass}`}>
            {tx.serviceName}
          </span>
          {/* Account */}
          <p className="text-[13px] font-bold text-brand-dark leading-tight">{tx.sourceAccount.accountName}</p>
          <p className="text-[11px] text-brand-charcoal/50 font-mono mt-0.5">{tx.receiptNumber}</p>
        </div>

        {/* Status Badge */}
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold shrink-0 mt-0.5 ${cfg.badgeClass}`}>
          <span className={`live-dot ${cfg.dotClass}`} />
          {cfg.label}
        </span>
      </div>

      {/* Divider */}
      <div className="h-px bg-brand-beige/50 mx-4" />

      {/* Card Middle: Target + Time */}
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="min-w-0">
          <p className="text-[12px] text-brand-charcoal/60 mb-0.5">Tujuan / Pelanggan</p>
          <p className="text-[13px] font-semibold text-brand-charcoal truncate">{tx.targetAccount}</p>
          {tx.customerName && (
            <p className="text-[11px] text-brand-charcoal/50 truncate">{tx.customerName}</p>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="text-[12px] text-brand-charcoal/60 mb-0.5">Waktu</p>
          <p className="text-[13px] font-semibold text-brand-charcoal tabular-nums">{formatDateTime(tx.createdAt)}</p>
        </div>
      </div>

      {/* Card Bottom: Delta amounts */}
      <div className="bg-brand-cream/50 px-4 py-3 space-y-2 border-t border-brand-beige/60">
        <DeltaRow label="Saldo Digital" value={tx.digitalAmount} />
        <DeltaRow label="Kas Laci" value={tx.cashAmount} />
        {tx.digitalAmount === 0 && tx.cashAmount === 0 && (
          <p className="text-[12px] text-brand-charcoal/40 text-center">Tidak ada perubahan saldo</p>
        )}
      </div>

      {/* Notes (if any) */}
      {tx.notes && (
        <div className="px-4 py-2 bg-amber-50 border-t border-amber-100">
          <p className="text-[11px] text-amber-700"><Glyph e="📝" className="mr-1" /> {tx.notes}</p>
        </div>
      )}

      {/* Actions Row */}
      <div className="flex items-center justify-end px-4 py-3 border-t border-slate-100">
        <ReceiptActions transaction={tx} />
      </div>
    </div>
  )
}

// ── Mobile Card List ──────────────────────────────────────────────────────────

interface Props {
  transactions: TransactionItem[]
  isLoading?: boolean
  embedded?: boolean
}

export function TransactionCardList({ transactions, isLoading = false, embedded = false }: Props) {
  if (isLoading) {
    return (
      <div className={`lg:hidden space-y-3 ${embedded ? 'p-3.5 bg-white' : ''}`}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-40 bg-slate-200/60 rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (transactions.length === 0) {
    return (
      <div className={`lg:hidden ${embedded ? 'p-3.5 bg-white' : 'bg-white rounded-2xl border border-slate-200'}`}>
        <MobileEmptyState />
      </div>
    )
  }

  return (
    <div className={`lg:hidden space-y-3 ${embedded ? 'p-3.5 bg-white' : ''}`}>
      {transactions.map((tx) => (
        <TransactionCard key={tx.id} tx={tx} />
      ))}
    </div>
  )
}
