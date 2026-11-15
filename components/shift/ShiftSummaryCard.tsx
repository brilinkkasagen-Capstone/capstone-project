'use client'

import { formatRupiah, formatDateTime } from '@/lib/utils/format'
import type { Shift } from '@/lib/types'

interface ShiftSummaryCardProps {
  shift: Shift
  totalTransactions: number
  totalNominal: number
  totalFee: number
  totalCashIn: number
  totalCashOut: number
  expectedCash: number
  onCloseShift: () => void
}

export function ShiftSummaryCard({
  shift,
  totalTransactions,
  totalNominal,
  totalFee,
  totalCashIn,
  totalCashOut,
  expectedCash,
  onCloseShift,
}: ShiftSummaryCardProps) {
  return (
    <div className="bg-[#FAF8F5] border border-brand-beige rounded-2xl p-6 space-y-6 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-brand-beige/60">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-brand-dark">Shift Aktif</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
              OPEN
            </span>
          </div>
          <p className="text-brand-charcoal/60 text-xs mt-1">
            Dibuka: {formatDateTime(shift.opened_at)} oleh <span className="text-brand-dark font-bold">{shift.kasir_name}</span>
          </p>
        </div>
        <button
          onClick={onCloseShift}
          className="px-4 py-2 bg-brand-terracotta/10 text-brand-terracotta border border-brand-terracotta/30 hover:bg-brand-terracotta hover:text-white rounded-xl text-sm font-semibold transition-all shadow-2xs"
        >
          Tutup Shift (Closing)
        </button>
      </div>

      {/* Grid Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-brand-beige shadow-2xs">
          <p className="text-brand-charcoal/60 text-xs font-medium">Kas Awal Laci</p>
          <p className="text-brand-dark text-lg font-bold mt-1 rupiah">{formatRupiah(shift.opening_cash)}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-brand-beige shadow-2xs">
          <p className="text-brand-charcoal/60 text-xs font-medium">Total Transaksi</p>
          <p className="text-brand-dark text-lg font-bold mt-1">{totalTransactions}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-brand-beige shadow-2xs">
          <p className="text-brand-charcoal/60 text-xs font-medium">Volume Total</p>
          <p className="text-brand-dark text-lg font-bold mt-1 rupiah">{formatRupiah(totalNominal)}</p>
        </div>
        <div className="bg-brand-cream/60 p-4 rounded-xl border border-brand-beige shadow-2xs">
          <p className="text-brand-charcoal/60 text-xs font-medium">Fee / Profit Kasir</p>
          <p className="text-emerald-700 text-lg font-bold mt-1 rupiah">+{formatRupiah(totalFee)}</p>
        </div>
      </div>

      {/* Cash Register Breakdown */}
      <div className="bg-brand-cream/40 rounded-xl p-5 border border-brand-beige space-y-3">
        <h3 className="text-sm font-bold text-brand-dark">Rekonsiliasi Kas Laci (Real-time)</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-brand-charcoal/70">
            <span>(+) Cash In (Setor Tunai, Fee, PPOB)</span>
            <span className="text-emerald-700 font-bold rupiah">+{formatRupiah(totalCashIn)}</span>
          </div>
          <div className="flex justify-between text-brand-charcoal/70">
            <span>(-) Cash Out (Tarik Tunai)</span>
            <span className="text-rose-700 font-bold rupiah">-{formatRupiah(totalCashOut)}</span>
          </div>
          <div className="border-t border-brand-beige/80 pt-2 flex justify-between font-bold text-brand-dark">
            <span>Kas Laci Saat Ini (Ekspektasi System)</span>
            <span className="text-lg text-brand-dark font-black rupiah">{formatRupiah(expectedCash)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
