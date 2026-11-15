'use client';

import React from 'react';
import { RefactoredOwnerTransaction } from '@/types/owner-transaction';
import { formatRupiah } from '@/lib/utils/format';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

interface FilteredTransactionSummaryProps {
  transactions: RefactoredOwnerTransaction[];
}

export function FilteredTransactionSummary({ transactions }: FilteredTransactionSummaryProps) {
  // 1. Calculate Volume Transaksi
  const totalVolume = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  // 2. Calculate Total COGS Bank
  const totalCogs = transactions.reduce((sum, tx) => sum + tx.bankFee, 0);

  // 3. Calculate Total Customer Admin
  const totalAdmin = transactions.reduce((sum, tx) => sum + tx.customerAdminFee, 0);

  // 4. Calculate Net Profit Total (Admin Pelanggan - COGS Bank)
  const netProfitTotal = totalAdmin - totalCogs;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans">
      {/* Volume Transaksi Card */}
      <div className="bg-white rounded-2xl border-t-[3px] border-t-teal-500 border border-brand-beige/70 p-4.5 shadow-xs space-y-3 bg-gradient-to-b from-teal-50/20 via-white to-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        <div className="flex justify-between items-center">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal-muted">Total Volume Transaksi</span>
          <div className="w-9 h-9 rounded-xl bg-brand-cream/80 border border-brand-beige/50 flex items-center justify-center text-[18px]">
            💳
          </div>
        </div>
        <div>
          <p className="text-[20px] font-black text-brand-charcoal leading-tight tabular-nums">
            {formatRupiah(totalVolume)}
          </p>
          <p className="text-[10px] text-brand-charcoal-muted mt-1">Total dana perputaran transaksi terfilter</p>
        </div>
        <div className="pt-2 border-t border-brand-beige/40 flex justify-between text-[10px] text-brand-charcoal-muted font-semibold">
          <span>Status Filter</span>
          <span className="text-brand-charcoal font-bold">{transactions.length} Transaksi</span>
        </div>
      </div>

      {/* Total COGS Bank Card */}
      <div className="bg-white rounded-2xl border-t-[3px] border-t-rose-500 border border-brand-beige/70 p-4.5 shadow-xs space-y-3 bg-gradient-to-b from-rose-50/20 via-white to-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        <div className="flex justify-between items-center">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-charcoal-muted">Total COGS Bank</span>
          <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-[18px]">
            🏦
          </div>
        </div>
        <div>
          <p className="text-[20px] font-black text-rose-600 leading-tight tabular-nums">
            -{formatRupiah(totalCogs)}
          </p>
          <p className="text-[10px] text-brand-charcoal-muted mt-1">Potongan biaya administrasi bank / EDC</p>
        </div>
        <div className="pt-2 border-t border-brand-beige/40 flex justify-between text-[10px] text-brand-charcoal-muted font-semibold">
          <span>Beban Biaya</span>
          <span className="text-rose-600 font-bold">Admin Bank</span>
        </div>
      </div>

      {/* Laba Bersih Total Card */}
      <div className="bg-white rounded-2xl border-t-[3px] border-t-emerald-500 border border-brand-beige/70 p-4.5 shadow-xs space-y-3 ring-1 ring-emerald-500/20 bg-gradient-to-b from-emerald-50/20 via-white to-emerald-50/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        <div className="flex justify-between items-center">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Laba Bersih Total</span>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[18px]">
            📈
          </div>
        </div>
        <div>
          <p className={`text-[20px] font-black leading-tight tabular-nums ${netProfitTotal >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {netProfitTotal >= 0 ? '+' : ''}{formatRupiah(netProfitTotal)}
          </p>
          <p className="text-[10px] text-brand-charcoal-muted mt-1">Margin riil (Fee Pelanggan dikurangi COGS Bank)</p>
        </div>
        <div className="pt-2 border-t border-brand-beige/40 flex justify-between text-[10px] text-brand-charcoal-muted font-semibold">
          <span>Profitabilitas</span>
          <span className={netProfitTotal >= 0 ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
            {netProfitTotal >= 0 ? 'Surplus' : 'Defisit'}
          </span>
        </div>
      </div>
    </div>
  );
}
