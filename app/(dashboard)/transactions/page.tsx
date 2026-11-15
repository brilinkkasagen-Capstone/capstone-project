'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { ShiftReconciliationBanner } from '@/components/transactions/ShiftReconciliationBanner'
import { TransactionFilterBar } from '@/components/transactions/TransactionFilterBar'
import { TransactionTable } from '@/components/transactions/TransactionTable'
import { TransactionCardList } from '@/components/transactions/TransactionCard'
import { useTransactionHistory } from '@/lib/hooks/useTransactionHistory'
import { useAuth } from '@/lib/hooks/useAuth'
import { useRouter } from 'next/navigation'

export default function TransactionsPage() {
  const { profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const {
    filters,
    setFilter,
    resetFilters,
    filteredTransactions,
    reconciliation,
    isAllMatched,
    accounts,
    isLoading,
  } = useTransactionHistory()

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  // Redirect Owner or Developer to Owner-exclusive Transaction Report route
  useEffect(() => {
    if (!authLoading && profile && (profile.role === 'owner' || profile.role === 'developer')) {
      router.replace('/reports/transactions')
    }
  }, [profile, authLoading, router])

  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-brand-cream relative">
      {/* ── Desktop Sidebar ──────────────────────────────────────── */}
      <div className="hidden lg:block relative z-40">
        <Sidebar />
      </div>

      {/* ── Mobile Sidebar Drawer ────────────────────────────────── */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-brand-dark/40 backdrop-blur-xs"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative flex w-auto bg-[#FAF8F5] shadow-2xl">
            <Sidebar onClose={() => setIsMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* ── Main Content ─────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        {/* ── Page Header (Floating Header Hub) ── */}
        <header className="shrink-0 my-3 mx-4 rounded-2xl border border-brand-beige/70 bg-white shadow-sm px-4 sm:px-5 py-3 relative overflow-hidden z-30 transition-all flex items-center justify-between">
          {/* Accent Top Border Stripe (Gradient seperti Header Developer) */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-dark via-brand-terracotta to-brand-dark/40" />

          {/* Left: Hamburger + Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-brand-charcoal/60 hover:bg-brand-beige/30 hover:text-brand-charcoal lg:hidden transition-colors cursor-pointer"
              title="Menu Utama"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-cream/80 border border-brand-beige/60 flex items-center justify-center shrink-0 text-[18px] shadow-2xs">
                🗓️
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[15px] font-bold text-brand-dark leading-tight">Riwayat Transaksi</h1>
                  <span className="hidden sm:inline-flex items-center font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-brand-cream/80 text-brand-dark border border-brand-beige/60 uppercase">
                    AUDIT SHIFT
                  </span>
                </div>
                <p className="text-[11px] text-brand-charcoal/60 font-medium hidden sm:block">Rekonsiliasi arus kas & riwayat mutasi shift kasir</p>
              </div>
            </div>
          </div>


        </header>

        {/* ── Scrollable Body ── */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* ── Metric Ribbon Rekonsiliasi Shift (Opsi 2) ── */}
          <ShiftReconciliationBanner
            summaries={reconciliation}
            isAllMatched={isAllMatched}
          />

          {/* ── Master Unified Container: Filter Bar + Tabel Transaksi ── */}
          {/* Outer Block Abu-abu — style Audit Trail Dashboard */}
          <div className="rounded-2xl bg-slate-600/8 border border-slate-300/40 shadow-sm overflow-hidden">
            {/* Block Header Label (gaya Audit Trail) */}
            <div className="px-5 pt-4 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[9.5px] font-black uppercase tracking-[0.15em] text-brand-charcoal/40">
                  DAFTAR RIWAYAT · AUDIT SHIFT
                </span>
              </div>
              <span className="text-[10px] font-semibold text-brand-charcoal/40 tabular-nums">
                {filteredTransactions.length} transaksi
              </span>
            </div>

            {/* Inner Container: Filter Bar + Tabel */}
            <div className="mx-3 mb-3 flex flex-col rounded-xl border border-brand-beige overflow-hidden shadow-xs bg-[#FAF8F5]">
              {/* Section Header Bar */}
              <div className="flex items-center justify-between px-5 py-3.5 bg-brand-dark">
                <div className="flex items-center gap-2.5">
                  <div className="w-1 h-4 rounded-full bg-brand-terracotta" />
                  <h2 className="text-[13px] font-black uppercase tracking-wider text-white/90">
                    Daftar Riwayat Transaksi
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-white/70 tabular-nums">
                    {filteredTransactions.length} transaksi ditemukan
                  </span>
                </div>
              </div>

              {/* Filter Controls */}
              <TransactionFilterBar
                filters={filters}
                accounts={accounts}
                onFilterChange={setFilter}
                onReset={resetFilters}
                resultCount={filteredTransactions.length}
                embedded
              />

              {/* Divider Line antara Filter Bar dan Tabel */}
              <div className="h-px bg-brand-beige/70" />

              {/* Data: Desktop Table */}
              <TransactionTable
                transactions={filteredTransactions}
                isLoading={isLoading}
                embedded
              />

              {/* Data: Mobile Card List */}
              <TransactionCardList
                transactions={filteredTransactions}
                isLoading={isLoading}
                embedded
              />
            </div>
          </div>

          {/* Bottom Padding for mobile safe-area */}
          <div className="h-4" />
        </main>
      </div>
    </div>
  )
}
