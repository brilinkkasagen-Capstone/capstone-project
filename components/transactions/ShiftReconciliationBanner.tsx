'use client'

import { useState } from 'react'
import { TrendingUp, TrendingDown, ChevronDown, ChevronUp, AlertCircle, CheckCircle2 } from 'lucide-react'
import type { ShiftReconciliationSummary } from '@/lib/types/transaction'
import { formatRupiah } from '@/lib/utils/format'

interface Props {
  summaries: ShiftReconciliationSummary[]
  isAllMatched: boolean
}

function DeltaChip({ value }: { value: number }) {
  const isPositive = value >= 0
  const Icon = isPositive ? TrendingUp : TrendingDown
  return (
    <span
      className={`inline-flex items-center gap-1 text-[12px] font-semibold tabular-nums ${
        isPositive ? 'text-emerald-600' : 'text-rose-600'
      }`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      {isPositive ? '+' : ''}{formatRupiah(value)}
    </span>
  )
}

export function ShiftReconciliationBanner({ summaries, isAllMatched }: Props) {
  const [expanded, setExpanded] = useState(false)

  if (summaries.length === 0) return null

  const totalDigital = summaries.reduce((acc, s) => acc + s.digitalBalanceChange, 0)
  const totalCash = summaries.reduce((acc, s) => acc + s.cashLaciChange, 0)
  const totalTransactions = summaries.reduce((acc, s) => acc + s.transactionCount, 0)

  return (
    <div className="space-y-3">
      {/* ── Metric Ribbon: 4 Compact Cards ────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* 1. Status Rekonsiliasi (Hero Card) */}
        <div
          className={`relative overflow-hidden rounded-2xl border-t-[3px] p-4 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${
            isAllMatched
              ? 'bg-gradient-to-br from-emerald-50/90 via-emerald-50/40 to-white border-x border-b border-emerald-200/80 border-t-emerald-600'
              : 'bg-gradient-to-br from-amber-50/90 via-amber-50/40 to-white border-x border-b border-amber-200/80 border-t-amber-500'
          }`}
        >
          {/* Large watermark background glyph */}
          <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[56px] opacity-[0.08] font-black leading-none">
            🎯
          </div>

          <div className="relative z-10 flex items-start gap-3.5">
            {/* Large Left Icon Badge */}
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs text-[22px] ${
                isAllMatched
                  ? 'bg-emerald-100 text-emerald-700 border border-emerald-200/70'
                  : 'bg-amber-100 text-amber-700 border border-amber-200/70'
              }`}
            >
              🎯
            </div>

            {/* Right Data Column */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/60 truncate">
                  Status Shift
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold shrink-0 ${
                    isAllMatched
                      ? 'bg-emerald-200/60 text-emerald-800'
                      : 'bg-amber-200/60 text-amber-800'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isAllMatched ? 'bg-emerald-500' : 'bg-amber-500'
                    } animate-pulse`}
                  />
                  LIVE
                </span>
              </div>

              <div className="mt-1">
                <h3
                  className={`text-[16px] sm:text-[17px] font-black tracking-tight leading-tight truncate ${
                    isAllMatched ? 'text-emerald-800' : 'text-amber-800'
                  }`}
                >
                  {isAllMatched ? 'MATCH · Sesuai' : 'SELISIH Kas'}
                </h3>
              </div>

              <div className="mt-2 pt-1.5 border-t border-black/5 flex items-center justify-between text-[11px]">
                <span className="text-brand-charcoal/60 text-[10px] font-medium truncate">
                  {summaries.length} rekening aktif
                </span>
                <button
                  onClick={() => setExpanded((prev) => !prev)}
                  className="text-[10px] font-bold text-brand-dark hover:text-brand-terracotta transition-colors flex items-center gap-0.5 cursor-pointer shrink-0"
                >
                  {expanded ? (
                    <>Tutup <ChevronUp className="w-3 h-3" /></>
                  ) : (
                    <>Rincian EDC <ChevronDown className="w-3 h-3" /></>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Saldo Digital Net */}
        <div className="relative overflow-hidden rounded-2xl border-t-[3px] border-t-blue-500 border border-brand-beige/80 bg-gradient-to-br from-blue-50/30 via-white to-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
          {/* Large watermark background glyph */}
          <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[56px] opacity-[0.08] font-black leading-none">
            💳
          </div>

          <div className="relative z-10 flex items-start gap-3.5">
            {/* Large Left Icon Badge */}
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 shadow-2xs text-[22px]">
              💳
            </div>

            {/* Right Data Column */}
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/60 truncate block">
                Saldo Digital (Net)
              </span>

              <div className="mt-1">
                <h3
                  className={`text-[16px] sm:text-[17px] font-black tabular-nums tracking-tight leading-tight truncate ${
                    totalDigital >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {totalDigital >= 0 ? '+' : ''}
                  {formatRupiah(totalDigital)}
                </h3>
              </div>

              <div className="mt-2 pt-1.5 border-t border-brand-beige/40">
                <p className="text-[10px] text-brand-charcoal/50 font-medium truncate">
                  Mutasi seluruh EDC / Bank
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Kas Fisik Laci Net */}
        <div className="relative overflow-hidden rounded-2xl border-t-[3px] border-t-amber-500 border border-brand-beige/80 bg-gradient-to-br from-amber-50/30 via-white to-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
          {/* Large watermark background glyph */}
          <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[56px] opacity-[0.08] font-black leading-none">
            💵
          </div>

          <div className="relative z-10 flex items-start gap-3.5">
            {/* Large Left Icon Badge */}
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0 shadow-2xs text-[22px]">
              💵
            </div>

            {/* Right Data Column */}
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/60 truncate block">
                Kas Laci (Net)
              </span>

              <div className="mt-1">
                <h3
                  className={`text-[16px] sm:text-[17px] font-black tabular-nums tracking-tight leading-tight truncate ${
                    totalCash >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {totalCash >= 0 ? '+' : ''}
                  {formatRupiah(totalCash)}
                </h3>
              </div>

              <div className="mt-2 pt-1.5 border-t border-brand-beige/40">
                <p className="text-[10px] text-brand-charcoal/50 font-medium truncate">
                  Estimasi mutasi kas fisik
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Total Transaksi */}
        <div className="relative overflow-hidden rounded-2xl border-t-[3px] border-t-brand-dark border border-brand-beige/80 bg-gradient-to-br from-brand-cream/30 via-white to-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
          {/* Large watermark background glyph */}
          <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[56px] opacity-[0.08] font-black leading-none">
            🧾
          </div>

          <div className="relative z-10 flex items-start gap-3.5">
            {/* Large Left Icon Badge */}
            <div className="w-12 h-12 rounded-2xl bg-brand-cream border border-brand-beige flex items-center justify-center shrink-0 shadow-2xs text-[22px]">
              🧾
            </div>

            {/* Right Data Column */}
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/60 truncate block">
                Total Transaksi
              </span>

              <div className="mt-1">
                <h3 className="text-[16px] sm:text-[17px] font-black text-brand-dark tabular-nums tracking-tight leading-tight truncate">
                  {totalTransactions} Sukses
                </h3>
              </div>

              <div className="mt-2 pt-1.5 border-t border-brand-beige/40">
                <p className="text-[10px] text-brand-charcoal/50 font-medium truncate">
                  Sesuai rentang filter aktif
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Expandable Detail Per-EDC / Rekening ───────────────────── */}
      {expanded && (
        <div className="p-3.5 rounded-2xl bg-white border border-brand-beige shadow-xs">
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-brand-beige/50">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal/70">
              Rincian Rekonsiliasi Per Rekening / EDC
            </span>
            <span className="text-[11px] text-brand-charcoal/50">
              {summaries.length} Akun Terdaftar
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {summaries.map((item) => (
              <div
                key={item.accountId}
                className={`rounded-xl p-3 border bg-[#FAF8F5] transition-all ${
                  item.isMatched
                    ? 'border-emerald-200/80'
                    : 'border-amber-300 ring-1 ring-amber-300/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="overflow-hidden">
                    <p className="text-[12px] font-bold text-brand-dark truncate">{item.accountName}</p>
                    <p className="text-[10px] text-brand-charcoal/50 font-mono">{item.accountNumber}</p>
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      item.isMatched
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-100 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {item.isMatched ? '✓ OK' : '! Selisih'}
                  </span>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-brand-charcoal/60">Saldo Digital</span>
                    <DeltaChip value={item.digitalBalanceChange} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-brand-charcoal/60">Kas Laci</span>
                    <DeltaChip value={item.cashLaciChange} />
                  </div>
                  <div className="pt-1 mt-1 border-t border-brand-beige/50 flex justify-between text-[10px] text-brand-charcoal/50">
                    <span>Transaksi</span>
                    <span className="font-semibold text-brand-dark">{item.transactionCount} transaksi</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
