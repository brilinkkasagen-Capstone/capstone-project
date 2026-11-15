'use client';

import React from 'react';
import { FinancialAccount } from '../types/account-master';
import { formatRupiah } from '@/lib/utils/format';
import { Wallet, CreditCard, AlertTriangle, ArrowUpRight } from 'lucide-react';

interface AccountHeaderProps {
  accounts: FinancialAccount[];
}

export function AccountHeader({ accounts }: AccountHeaderProps) {
  const activeAccounts = accounts.filter(a => a.isActive);
  
  // 1. Total Liquidity
  const totalLiquidity = activeAccounts.reduce((sum, a) => sum + a.currentBalance, 0);

  // 2. Cash vs Digital percentages
  const cashBalance = activeAccounts
    .filter(a => a.accountType === 'CASH_DRAWER')
    .reduce((sum, a) => sum + a.currentBalance, 0);
    
  const digitalBalance = totalLiquidity - cashBalance;
  
  const cashPct = totalLiquidity > 0 ? (cashBalance / totalLiquidity) * 100 : 0;
  const digitalPct = totalLiquidity > 0 ? (digitalBalance / totalLiquidity) * 100 : 0;

  // 3. Critical Accounts count
  const criticalAccounts = activeAccounts.filter(a => a.currentBalance < a.minBalanceThreshold);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans">
      {/* Card 1: Total Liquidity */}
      <div className="bg-brand-dark text-white rounded-3xl p-5 shadow-sm space-y-3 relative overflow-hidden border-t-[3px] border-t-brand-terracotta border border-brand-beige/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        <div className="absolute right-4 top-4 text-white/5 text-[54px] font-black">💰</div>
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-black uppercase tracking-wider text-brand-bluegray">Total Likuiditas Toko</span>
          <div className="w-8 h-8 rounded-xl bg-white/10 text-brand-cream flex items-center justify-center text-[16px]">
            💰
          </div>
        </div>
        <div>
          <h2 className="text-[22px] font-black leading-tight tabular-nums text-white">
            {formatRupiah(totalLiquidity)}
          </h2>
          <p className="text-[10.5px] text-brand-cream/80 mt-1">Konsolidasi seluruh kas fisik & saldo digital</p>
        </div>
      </div>

      {/* Card 2: Cash vs Digital Ratio */}
      <div className="bg-white rounded-3xl border-t-[3px] border-t-blue-500 border border-brand-beige/70 p-5 shadow-xs flex flex-col justify-between bg-gradient-to-b from-blue-50/20 via-white to-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        <div className="flex justify-between items-center pb-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal-muted">Porsi Alokasi Modal</span>
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center text-[16px] border border-blue-100">
            📊
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-[11px] font-bold text-brand-charcoal">
            <span>Kas Fisik: {cashPct.toFixed(0)}%</span>
            <span>Digital: {digitalPct.toFixed(0)}%</span>
          </div>
          {/* Progress Bar */}
          <div className="w-full h-2.5 bg-brand-cream-light rounded-full overflow-hidden flex">
            <div className="bg-brand-terracotta h-full transition-all duration-500" style={{ width: `${cashPct}%` }} />
            <div className="bg-brand-dark h-full transition-all duration-500" style={{ width: `${digitalPct}%` }} />
          </div>
          <div className="flex justify-between text-[9.5px] text-brand-charcoal-muted font-semibold leading-none pt-0.5">
            <span>{formatRupiah(cashBalance)}</span>
            <span>{formatRupiah(digitalBalance)}</span>
          </div>
        </div>
      </div>

      {/* Card 3: Alert low threshold accounts */}
      <div className={`rounded-3xl border-t-[3px] border p-5 shadow-xs flex items-center gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        criticalAccounts.length > 0
          ? 'bg-rose-50/80 border-rose-300 border-t-rose-500 ring-1 ring-rose-500/20'
          : 'bg-gradient-to-b from-emerald-50/20 via-white to-white border-brand-beige/70 border-t-emerald-500 ring-1 ring-emerald-500/10'
      }`}>
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
          criticalAccounts.length > 0
            ? 'bg-rose-100 border-rose-300 text-rose-600'
            : 'bg-emerald-50 border-emerald-200 text-emerald-600'
        }`}>
          {criticalAccounts.length > 0 ? (
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          ) : (
            <span className="text-[20px]">✅</span>
          )}
        </div>
        <div className="space-y-0.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal-muted block">Kondisi Kesehatan Saldo</span>
          {criticalAccounts.length > 0 ? (
            <>
              <p className="text-[14px] font-black text-rose-700 leading-tight">
                {criticalAccounts.length} Akun Limit Kritis!
              </p>
              <p className="text-[10.5px] text-rose-500 leading-tight font-medium">
                Saldo menyentuh di bawah threshold aman
              </p>
            </>
          ) : (
            <>
              <p className="text-[14px] font-black text-emerald-700 leading-tight">
                Seluruh Saldo Aman
              </p>
              <p className="text-[10.5px] text-brand-charcoal-muted leading-tight font-medium">
                Semua akun berada di atas threshold limit
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
