'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { AIChatDrawer } from '@/components/ai/AIChatDrawer';
import { IncomeProfitChart } from './components/IncomeProfitChart';
import { CashierActivityLogWidget } from './components/CashierActivityLogWidget';
import { DashboardTimeFilter, DashboardFilterState } from './components/DashboardTimeFilter';
import { GroupedSelect } from '@/components/ui/GroupedSelect';
import { DropdownGroup } from '@/types/ui';
import { DailyFinancialChartData } from '@/types/financial';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Banknote,
  BarChart3,
  AlertTriangle,
  Sparkles,
  Activity,
  ArrowUpRight
} from 'lucide-react';
import { OwnerPageHeader } from '@/components/layout/OwnerPageHeader';
import { useQuery } from '@tanstack/react-query';
import { getOwnerDashboardStats, getOwnerTransactions } from '@/lib/actions/owner';
import { getExpenses } from '@/lib/actions/expense.actions';
import { getOutletAccounts } from '@/lib/actions/service.actions';
import { useMemo } from 'react';
import { formatRupiah } from '@/lib/utils/format';

export default function ExecutiveDashboard() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState<'financial' | 'operational'>('financial');

  const [timeFilter, setTimeFilter] = useState<DashboardFilterState>(() => {
    const start = new Date();
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return {
      timePreset: 'LAST_7_DAYS',
      startDateTime: start.toISOString(),
      endDateTime: end.toISOString()
    };
  });

  const { data: statsData, isLoading: isStatsLoading } = useQuery({
    queryKey: ['owner-dashboard-stats'],
    queryFn: async () => {
      const res = await getOwnerDashboardStats();
      if (res.success && res.data) {
        return res.data;
      }
      return null;
    }
  });

  const { data: dbAccounts = [] } = useQuery({
    queryKey: ['owner-accounts-all'],
    queryFn: async () => {
      const res = await getOutletAccounts();
      if (res.success && res.data) {
        return res.data;
      }
      return [];
    }
  });

  const { data: dbTransactions = [] } = useQuery({
    queryKey: ['owner-transactions-all'],
    queryFn: async () => {
      const res = await getOwnerTransactions();
      if (res.success && res.data) {
        return res.data;
      }
      return [];
    }
  });

  const { data: dbExpenses = [] } = useQuery({
    queryKey: ['owner-expenses-all'],
    queryFn: async () => {
      const res = await getExpenses();
      if (res.success && res.data) {
        return res.data;
      }
      return [];
    }
  });

  const liquidityBalances = useMemo(() => {
    let totalDigitalLiquidity = 0;
    let totalPhysicalCash = 0;

    if (dbAccounts.length > 0) {
      dbAccounts.forEach((acc: any) => {
        const bal = Number(acc.balance || 0);
        const typeUpper = (acc.type || '').toUpperCase();
        if (typeUpper === 'CASH_DRAWER' || typeUpper === 'CASH') {
          totalPhysicalCash += bal;
        } else {
          totalDigitalLiquidity += bal;
        }
      });
    }

    if (statsData) {
      if (statsData.totalDigitalLiquidity > 0) {
        totalDigitalLiquidity = statsData.totalDigitalLiquidity;
      }
      if (statsData.totalPhysicalCash > 0) {
        totalPhysicalCash = statsData.totalPhysicalCash;
      }
    }

    return { totalDigitalLiquidity, totalPhysicalCash };
  }, [dbAccounts, statsData]);

  const filteredStats = useMemo(() => {
    let grossVolume = 0;
    let txCount = 0;
    let grossAdminIncome = 0;
    let totalBankCogs = 0;
    let totalOpex = 0;

    const start = new Date(timeFilter.startDateTime).getTime();
    const end = new Date(timeFilter.endDateTime).getTime();

    dbTransactions.forEach((tx: any) => {
      const txTime = new Date(tx.created_at).getTime();
      if (txTime >= start && txTime <= end) {
        const adminFee = Number(tx.admin_fee || 0);
        const bankFee = Number(tx.bank_fee || 0);
        const amount = Number(tx.amount || 0);

        grossAdminIncome += adminFee;
        totalBankCogs += bankFee;
        grossVolume += amount;
        txCount += 1;
      }
    });

    dbExpenses.forEach((exp: any) => {
      const expTime = new Date(exp.expense_date || exp.created_at).getTime();
      if (expTime >= start && expTime <= end) {
        totalOpex += Number(exp.amount || 0);
      }
    });

    const netProfit = grossAdminIncome - totalBankCogs - totalOpex;

    const serviceMap = new Map<string, number>();

    dbTransactions.forEach((tx: any) => {
      const txTime = new Date(tx.created_at).getTime();
      if (txTime >= start && txTime <= end) {
        let name = 'Lainnya';
        if (tx.type === 'TARIK_TUNAI') name = 'Tarik Tunai';
        else if (tx.type === 'SETOR_TUNAI') name = 'Setor Tunai';
        else if (tx.type === 'TRANSFER' || tx.type === 'TRANSFER_BANK') name = 'Transfer Bank';
        else if (tx.type) name = tx.type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());

        serviceMap.set(name, (serviceMap.get(name) || 0) + 1);
      }
    });

    const dynamicServices = Array.from(serviceMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    return { netProfit, grossVolume, txCount, dynamicServices, totalOpex };
  }, [dbTransactions, dbExpenses, timeFilter]);

  const chartData = useMemo<DailyFinancialChartData[]>(() => {
    const dailyMap = new Map<string, DailyFinancialChartData>();

    const startDate = new Date(timeFilter.startDateTime);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(timeFilter.endDateTime);
    endDate.setHours(23, 59, 59, 999);

    const startMs = startDate.getTime();
    const endMs = endDate.getTime();

    // Generate consecutive days from startDate to endDate
    const curr = new Date(startDate);
    while (curr.getTime() <= endMs) {
      const year = curr.getFullYear();
      const month = String(curr.getMonth() + 1).padStart(2, '0');
      const day = String(curr.getDate()).padStart(2, '0');
      const dateKey = `${year}-${month}-${day}`;
      const dayLabel = curr.toLocaleDateString('id-ID', { weekday: 'short' });

      if (!dailyMap.has(dateKey)) {
        dailyMap.set(dateKey, {
          date: dateKey,
          dayLabel,
          grossVolume: 0,
          totalExpenses: 0,
          netProfitReal: 0,
          breakdown: { customerAdmin: 0, cogsBank: 0, opexAmount: 0 }
        });
      }

      curr.setDate(curr.getDate() + 1);
    }

    dbTransactions.forEach((tx: any) => {
      const txDate = new Date(tx.created_at);
      const txTime = txDate.getTime();
      if (txTime >= startMs && txTime <= endMs) {
        const year = txDate.getFullYear();
        const month = String(txDate.getMonth() + 1).padStart(2, '0');
        const day = String(txDate.getDate()).padStart(2, '0');
        const dateKey = `${year}-${month}-${day}`;

        if (dailyMap.has(dateKey)) {
          const current = dailyMap.get(dateKey)!;
          const amount = Number(tx.amount || 0);
          const adminFee = Number(tx.admin_fee || 0);
          const bankFee = Number(tx.bank_fee || 0);

          current.grossVolume += amount;
          current.totalExpenses += bankFee;
          current.netProfitReal += (adminFee - bankFee);
          current.breakdown.customerAdmin += adminFee;
          current.breakdown.cogsBank += bankFee;
        }
      }
    });

    dbExpenses.forEach((exp: any) => {
      const expDate = new Date(exp.expense_date || exp.created_at);
      const expTime = expDate.getTime();
      if (expTime >= startMs && expTime <= endMs) {
        const year = expDate.getFullYear();
        const month = String(expDate.getMonth() + 1).padStart(2, '0');
        const day = String(expDate.getDate()).padStart(2, '0');
        const dateKey = `${year}-${month}-${day}`;

        if (dailyMap.has(dateKey)) {
          const current = dailyMap.get(dateKey)!;
          const opexAmount = Number(exp.amount || 0);

          current.totalExpenses += opexAmount;
          current.netProfitReal -= opexAmount;
          current.breakdown.opexAmount += opexAmount;
        }
      }
    });

    return Array.from(dailyMap.values());
  }, [dbTransactions, dbExpenses, timeFilter]);

  const stats = statsData || {
    netProfitToday: 0,
    netProfitWeekly: 0,
    netProfitMonthly: 0,
    totalDigitalLiquidity: 0,
    totalPhysicalCash: 0,
    grossVolumeToday: 0,
    transactionCountToday: 0,
    alerts: {
      lowBalanceAccounts: [],
      unmatchedShiftsCount: 0,
    }
  };

  useEffect(() => {
    const checkFlags = () => {
      const stored = localStorage.getItem('pos-feature-flags');
      if (stored) {
        try {
          const flags = JSON.parse(stored);
          const aiFlag = flags.find((f: any) => f.key === 'ai_liquidity_advisor');
          if (aiFlag) {
            setAiEnabled(aiFlag.isEnabled);
          }
        } catch (e) { }
      }
    };
    checkFlags();

    window.addEventListener('feature-flags-updated', checkFlags);
    return () => window.removeEventListener('feature-flags-updated', checkFlags);
  }, []);

  if (isStatsLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#FAF8F5]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-dark border-t-transparent" />
          <span className="text-sm font-semibold text-brand-charcoal-muted">Memuat dashboard eksekutif...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#FAF8F5] relative">
      {/* Sidebar */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Navigation Overlay */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-brand-dark/40 backdrop-blur-xs"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <div className="relative flex w-auto bg-white shadow-2xl">
            <Sidebar onClose={() => setIsMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">

        {/* Header */}
        <OwnerPageHeader
          emoji="🏠"
          title="Dashboard Eksekutif"
          subtitle="Analisis bisnis & performa outlet Agen BRILink"
          onMenuClick={() => setIsMobileSidebarOpen(true)}

        />

        {/* Body content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">

          <DashboardTimeFilter filter={timeFilter} onChange={setTimeFilter} />

          {/* ── Smart Alert Banner ── */}
          {(stats.alerts.lowBalanceAccounts.length > 0 || stats.alerts.unmatchedShiftsCount > 0) && (
            <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 flex flex-col md:flex-row gap-3.5 items-start md:items-center justify-between">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-[13px] font-bold text-amber-800 leading-tight">Peringatan Operasional & Saldo</h3>
                  <div className="mt-1 space-y-1">
                    {stats.alerts.lowBalanceAccounts.map((alert: any, i: number) => (
                      <p key={i} className="text-[11px] text-amber-700">
                        ⚠️ Saldo EDC rendah: <span className="font-semibold">{alert}</span> di bawah batas minimum (Rp 3.000.000)
                      </p>
                    ))}
                    {stats.alerts.unmatchedShiftsCount > 0 && (
                      <p className="text-[11px] text-amber-700">
                        🔴 Ditemukan <span className="font-bold">{stats.alerts.unmatchedShiftsCount} laporan shift kasir</span> dengan selisih kas opname!
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => window.location.href = '/reports'}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold rounded-lg transition-colors active:scale-95 shrink-0 self-end md:self-auto"
              >
                Tinjau Laporan
              </button>
            </div>
          )}

          {/* ── DUAL-BALANCE HERO METRIC CARDS ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-sans">

            {/* Laba Bersih Card */}
            <div className="bg-white rounded-2xl border border-brand-beige/90 p-4.5 shadow-xs space-y-3 relative overflow-hidden ring-1 ring-emerald-500/20 bg-gradient-to-b from-white to-emerald-50/15">
              <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Laba Bersih (Net Profit)</span>
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[18px]">
                  📈
                </div>
              </div>
              <div>
                <p className="text-[20px] font-black text-emerald-700 leading-tight tabular-nums">{formatRupiah(filteredStats.netProfit)}</p>
                <p className="text-[10px] text-brand-charcoal-muted mt-1">Laba bersih berdasarkan waktu terpilih</p>
              </div>
              <div className="pt-2 border-t border-brand-beige/40 flex justify-between text-[10px] text-brand-charcoal-muted font-semibold">
                <span>{timeFilter.timePreset === 'TODAY' ? 'Hari Ini' : timeFilter.timePreset === 'LAST_7_DAYS' ? '7 Hari Terakhir' : timeFilter.timePreset === 'THIS_MONTH' ? 'Bulan Ini' : 'Rentang Kustom'}</span>
                <span className="text-emerald-600 font-bold">{filteredStats.txCount} Transaksi Sukses</span>
              </div>
            </div>

            {/* Likuiditas Digital Card */}
            <div className="bg-brand-dark rounded-2xl border border-brand-beige/30 p-4.5 shadow-xs text-white space-y-3 relative overflow-hidden ring-1 ring-white/10">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-terracotta to-brand-cream/60" />
              <div className="absolute right-2.5 top-2 text-white/5 text-[54px] font-black pointer-events-none">💳</div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-bluegray">Likuiditas Digital</span>
                <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-[18px]">
                  💳
                </div>
              </div>
              <div>
                <p className="text-[20px] font-black leading-tight text-white tabular-nums">{formatRupiah(liquidityBalances.totalDigitalLiquidity)}</p>
                <p className="text-[10px] text-brand-bluegray mt-1">Gabungan seluruh saldo EDC & Bank</p>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between text-[10px] text-brand-cream/80">
                <span>Aktif Terpantau</span>
                <span className="text-emerald-400 font-bold">Terkonsolidasi</span>
              </div>
            </div>

            {/* Uang Tunai Laci Card */}
            <div className="bg-white rounded-2xl border border-brand-beige/90 p-4.5 shadow-xs space-y-3 relative overflow-hidden ring-1 ring-amber-500/20">
              <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal-muted">Uang Tunai Laci</span>
                <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[18px]">
                  💵
                </div>
              </div>
              <div>
                <p className="text-[20px] font-black text-brand-charcoal leading-tight tabular-nums">{formatRupiah(liquidityBalances.totalPhysicalCash)}</p>
                <p className="text-[10px] text-brand-charcoal-muted mt-1">Total estimasi fisik kas laci aktif</p>
              </div>
              <div className="pt-2 border-t border-brand-beige/40 flex justify-between text-[10px] text-brand-charcoal-muted font-semibold">
                <span>Shift Aktif</span>
                <span className="text-brand-dark flex items-center gap-1 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live Kasir
                </span>
              </div>
            </div>

            {/* Volume Gross Card */}
            <div className="bg-white rounded-2xl border border-brand-beige/90 p-4.5 shadow-xs space-y-3 relative overflow-hidden ring-1 ring-brand-terracotta/20">
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-terracotta" />
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal-muted">Total Volume Gross</span>
                <div className="w-9 h-9 rounded-xl bg-brand-terracotta/10 border border-brand-terracotta/20 flex items-center justify-center text-[18px]">
                  📊
                </div>
              </div>
              <div>
                <p className="text-[20px] font-black text-brand-charcoal leading-tight tabular-nums">{formatRupiah(filteredStats.grossVolume)}</p>
                <p className="text-[10px] text-brand-charcoal-muted mt-1">Perputaran dana pada rentang waktu terpilih</p>
              </div>
              <div className="pt-2 border-t border-brand-beige/40 text-[10px] text-brand-charcoal-muted font-semibold flex justify-between">
                <span>Rerata / Transaksi</span>
                <span className="text-brand-charcoal font-bold">{filteredStats.txCount > 0 ? formatRupiah(Math.round(filteredStats.grossVolume / filteredStats.txCount)) : 'Rp 0'}</span>
              </div>
            </div>

          </div>

          {/* ── TAB SELECTOR: Strategic Financial vs Daily Operational ── */}
          <div className="bg-white/90 p-1.5 rounded-2xl border border-brand-beige/80 shadow-xs flex flex-col sm:flex-row gap-1.5 font-sans">
            <button
              type="button"
              onClick={() => setActiveTab('financial')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-[12px] font-extrabold transition-all cursor-pointer ${activeTab === 'financial'
                ? 'bg-brand-dark text-white shadow-xs'
                : 'text-brand-charcoal-muted hover:text-brand-charcoal hover:bg-brand-cream/60'
                }`}
            >
              <span>📊 Analisis Finansial & Tren</span>
              <span className={`text-[10px] py-0.5 px-2 rounded-full font-bold ${activeTab === 'financial'
                ? 'bg-white/15 text-brand-cream'
                : 'bg-brand-cream text-brand-charcoal-muted'
                }`}>
                Grafik & Komposisi
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('operational')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-[12px] font-extrabold transition-all cursor-pointer ${activeTab === 'operational'
                ? 'bg-brand-dark text-white shadow-xs'
                : 'text-brand-charcoal-muted hover:text-brand-charcoal hover:bg-brand-cream/60'
                }`}
            >
              <div className="flex items-center gap-1.5">
                <span>🏪 Operasional Kasir & Kas</span>
                {stats.alerts.unmatchedShiftsCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" title="Ada selisih shift kasir" />
                )}
              </div>
              <span className={`text-[10px] py-0.5 px-2 rounded-full font-bold ${activeTab === 'operational'
                ? 'bg-white/15 text-brand-cream'
                : 'bg-brand-cream text-brand-charcoal-muted'
                }`}>
                Audit & Log Kasir
              </span>
            </button>
          </div>

          {/* ── TAB 1: KINERJA FINANSIAL & TREN ── */}
          {activeTab === 'financial' && (
            <div className="space-y-4 animate-fade-in">
              {/* ── CHARTS SECTION ── */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* ── TREND CHART (Takes 2 columns) ── */}
                <div className="lg:col-span-2">
                  <IncomeProfitChart data={chartData} />
                </div>

                {/* ── PIE / DONUT CHART (Takes 1 column) ── */}
                <div className="bg-white rounded-2xl border border-brand-beige/80 p-5 shadow-xs space-y-4 flex flex-col relative overflow-hidden">
                  {/* Accent top stripe */}
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-brand-terracotta via-amber-400 to-brand-terracotta/40" />

                  <div className="flex items-center gap-2.5 border-b border-brand-beige/40 pb-3.5">
                    <div className="w-8 h-8 rounded-xl bg-brand-cream/80 border border-brand-beige/60 flex items-center justify-center text-[15px] shadow-2xs">
                      📊
                    </div>
                    <div>
                      <h3 className="font-bold text-[14px] text-brand-charcoal leading-tight">Komposisi Layanan</h3>
                      <p className="text-[10.5px] text-brand-charcoal-muted mt-0.5">Distribusi transaksi berdasarkan jenis</p>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col items-center justify-center pt-1">
                    {(() => {
                      const total = filteredStats.txCount || 1; // Prevent div zero

                      // Palette for top 5 using harmonized brand palette
                      const colors = ['#1E293B', '#C85A32', '#10B981', '#D97706', '#64748B', '#8C7A6B'];

                      let accumulatedPct = 0;
                      const slices: { color: string, name: string, pct: number, start: number, end: number }[] = [];

                      filteredStats.dynamicServices.slice(0, 5).forEach((srv, i) => {
                        const pct = Math.round((srv.count / total) * 100);
                        slices.push({ color: colors[i], name: srv.name, pct, start: accumulatedPct, end: accumulatedPct + pct });
                        accumulatedPct += pct;
                      });

                      // Group remaining into 'Lainnya'
                      const remaining = filteredStats.dynamicServices.slice(5).reduce((acc, curr) => acc + curr.count, 0);
                      if (remaining > 0) {
                        const pct = 100 - accumulatedPct;
                        slices.push({ color: colors[5], name: 'Lainnya', pct, start: accumulatedPct, end: 100 });
                      } else if (slices.length > 0) {
                        slices[slices.length - 1].end = 100;
                      }

                      const gradStr = filteredStats.txCount === 0
                        ? 'conic-gradient(#E8E3D9 0% 100%)'
                        : `conic-gradient(${slices.map(s => `${s.color} ${s.start}% ${s.end}%`).join(', ')})`;

                      return (
                        <>
                          {/* Modern Donut Graphic */}
                          <div className="relative w-44 h-44 rounded-full flex items-center justify-center p-2.5 shadow-sm bg-brand-cream/30 border border-brand-beige/50">
                            <div
                              className="relative w-full h-full rounded-full flex items-center justify-center shadow-xs"
                              style={{ background: gradStr }}
                            >
                              {/* Inner cutout with subtle shadow */}
                              <div className="w-28 h-28 bg-white rounded-full shadow-inner flex items-center justify-center flex-col border border-brand-beige/40">
                                <span className="text-[9.5px] uppercase font-bold text-brand-charcoal-muted tracking-wider">Total</span>
                                <span className="text-2xl font-black text-brand-charcoal leading-tight">{filteredStats.txCount}</span>
                                <span className="text-[9.5px] font-semibold text-brand-charcoal-muted">Transaksi</span>
                              </div>
                            </div>
                          </div>

                          {/* Service Breakdown List with Progress Bars */}
                          <div className="w-full mt-5 flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                            {slices.map((s, i) => (
                              <div key={i} className="group p-2 rounded-xl bg-brand-cream/20 hover:bg-brand-cream/50 border border-brand-beige/40 transition-all">
                                <div className="flex items-center justify-between text-xs mb-1.5">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                                    <span className="text-brand-charcoal font-bold truncate max-w-[140px]" title={s.name}>{s.name}</span>
                                  </div>
                                  <span className="font-extrabold text-brand-charcoal tabular-nums">{s.pct}%</span>
                                </div>
                                <div className="w-full h-1.5 bg-brand-beige/40 rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{ width: `${s.pct}%`, backgroundColor: s.color }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: OPERASIONAL KASIR & KAS ── */}
          {activeTab === 'operational' && (
            <div className="space-y-4 animate-fade-in">
              {/* ── AI BUSINESS INSIGHT NARRATIVE WIDGET (Liquidity & Cashier Audit Briefing) ── */}
              {aiEnabled && (() => {
                const physicalCash = liquidityBalances.totalPhysicalCash || stats.totalPhysicalCash || 0;
                const digitalLiquidity = liquidityBalances.totalDigitalLiquidity || stats.totalDigitalLiquidity || 0;
                const lowAccounts = stats.alerts?.lowBalanceAccounts || [];
                const unmatchedCount = stats.alerts?.unmatchedShiftsCount || 0;

                return (
                  <div className="bg-gradient-to-r from-brand-cream-light to-brand-beige/20 border border-brand-beige/80 rounded-2xl p-5 shadow-xs space-y-3 relative overflow-hidden font-sans">
                    <div className="absolute right-4 top-4 text-brand-dark/5 text-5xl">✨</div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4.5 h-4.5 text-brand-terracotta animate-pulse" />
                      <h3 className="font-bold text-[14px] text-brand-charcoal">Analisa AI Co-Pilot Bisnis Anda</h3>
                      <span className="bg-brand-cream text-brand-dark text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-brand-beige/60">Insight Operasional</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                      {/* Card 1: Kas Fisik */}
                      <div className="bg-white/90 backdrop-blur-xs p-3.5 rounded-xl border border-brand-beige/60 space-y-1">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${physicalCash >= 3000000 ? 'text-emerald-600' : physicalCash > 0 ? 'text-amber-600' : 'text-brand-dark'}`}>
                          {physicalCash >= 3000000 ? 'Kas Fisik Optimal' : physicalCash > 0 ? 'Kas Fisik Terbatas' : 'Kas Fisik Laci'}
                        </span>
                        <p className="text-[12px] text-brand-charcoal leading-relaxed font-medium">
                          {physicalCash >= 3000000 ? (
                            <>Uang tunai laci saat ini tercatat <strong className="text-emerald-700 font-extrabold">{formatRupiah(physicalCash)}</strong>. Kapasitas modal siap melayani penarikan tunai nasabah.</>
                          ) : physicalCash > 0 ? (
                            <>Uang tunai laci saat ini <strong className="text-amber-700 font-extrabold">{formatRupiah(physicalCash)}</strong>. Disarankan rebalance/tambah modal tunai jika transaksi tarik tunai meningkat.</>
                          ) : (
                            <>Belum ada mutasi uang fisik laci aktif. Pastikan kasir telah membuka shift operasional.</>
                          )}
                        </p>
                      </div>

                      {/* Card 2: Likuiditas Digital */}
                      <div className="bg-white/90 backdrop-blur-xs p-3.5 rounded-xl border border-brand-beige/60 space-y-1">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${lowAccounts.length > 0 ? 'text-rose-500' : 'text-brand-dark'}`}>
                          {lowAccounts.length > 0 ? 'Peringatan Saldo Rendah' : 'Likuiditas Operasional'}
                        </span>
                        <p className="text-[12px] text-brand-charcoal leading-relaxed font-medium">
                          {lowAccounts.length > 0 ? (
                            <>Terdapat <strong className="text-rose-600 font-extrabold">{lowAccounts.length} rekening</strong> bersaldo rendah ({lowAccounts.join(', ')}). Segera lakukan rebalancing.</>
                          ) : (
                            <>Saldo digital EDC & rekening tercatat sebesar <strong className="text-brand-dark font-extrabold">{formatRupiah(digitalLiquidity)}</strong>. Cadangan modal digital dalam kondisi likuid.</>
                          )}
                        </p>
                      </div>

                      {/* Card 3: Rekonsiliasi Shift */}
                      <div className="bg-white/90 backdrop-blur-xs p-3.5 rounded-xl border border-brand-beige/60 space-y-1">
                        <span className={`text-[10px] font-extrabold uppercase tracking-wider ${unmatchedCount > 0 ? 'text-rose-500' : 'text-emerald-600'}`}>
                          {unmatchedCount > 0 ? 'Audit Selisih Kas' : 'Integritas Kasir'}
                        </span>
                        <p className="text-[12px] text-brand-charcoal leading-relaxed font-medium">
                          {unmatchedCount > 0 ? (
                            <>Terdapat <strong className="text-rose-600 font-extrabold">{unmatchedCount} shift ditutup</strong> yang memiliki selisih kas fisik vs sistem. Silakan periksa log audit kasir.</>
                          ) : (
                            <>Seluruh penutupan shift kasir tercatat <strong className="text-emerald-700 font-extrabold">100% klop & presisi</strong> tanpa adanya selisih kas laci.</>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* ── Cashier Activity Log Widget ── */}
              <CashierActivityLogWidget timeFilter={timeFilter} />
            </div>
          )}

          <div className="h-4" />
        </main>
      </div>

      {/* Floating AI Chat Drawer */}
      <AIChatDrawer />
    </div>
  );
}
