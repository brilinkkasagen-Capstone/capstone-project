'use client';

import React from 'react';
import { formatRupiah } from '@/lib/utils/format';
import { TrendingUp, TrendingDown, DollarSign, Wallet, ShieldAlert, Award } from 'lucide-react';

interface ReportMetricCardsProps {
  grossVolume: number;
  cogsBankFee: number;
  totalOpex: number;
  netProfitReal: number;
  momGrowth: {
    grossVolumePct: number;
    cogsPct: number;
    opexPct: number;
    netProfitPct: number;
  };
}

export function ReportMetricCards({
  grossVolume,
  cogsBankFee,
  totalOpex,
  netProfitReal,
  momGrowth,
}: ReportMetricCardsProps) {
  
  const renderGrowthIndicator = (pct: number) => {
    const isPositive = pct >= 0;
    const absPct = Math.abs(pct).toFixed(1);
    
    return (
      <div className={`flex items-center gap-1 text-[11px] font-bold ${
        isPositive ? 'text-emerald-600' : 'text-rose-600'
      }`}>
        {isPositive ? (
          <TrendingUp className="w-3.5 h-3.5" />
        ) : (
          <TrendingDown className="w-3.5 h-3.5" />
        )}
        <span>{isPositive ? '+' : '-'}{absPct}% MoM</span>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-sans">
      {/* 1. Omset Gross */}
      <div className="bg-white p-4.5 rounded-2xl border-t-[3px] border-t-teal-500 border border-brand-beige/60 shadow-xs space-y-3 bg-gradient-to-b from-teal-50/20 via-white to-white">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-brand-charcoal-muted uppercase tracking-wider">Omset Gross (Volume)</span>
          <div className="w-9 h-9 rounded-xl bg-brand-cream/80 border border-brand-beige/50 flex items-center justify-center text-[18px]">
            💵
          </div>
        </div>
        <div>
          <p className="text-[20px] font-black text-brand-charcoal leading-tight tabular-nums">
            {formatRupiah(grossVolume)}
          </p>
          <p className="text-[10px] text-brand-charcoal-muted mt-1">Total perputaran uang kotor</p>
        </div>
        <div className="pt-2 border-t border-brand-beige/30 flex justify-between items-center">
          <span className="text-[10px] font-semibold text-brand-charcoal-muted">Pertumbuhan</span>
          {renderGrowthIndicator(momGrowth.grossVolumePct)}
        </div>
      </div>

      {/* 2. COGS (Biaya Bank) */}
      <div className="bg-white p-4.5 rounded-2xl border-t-[3px] border-t-rose-500 border border-brand-beige/60 shadow-xs space-y-3 bg-gradient-to-b from-rose-50/20 via-white to-white">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-brand-charcoal-muted uppercase tracking-wider">COGS (Biaya Bank)</span>
          <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-[18px]">
            🏦
          </div>
        </div>
        <div>
          <p className="text-[20px] font-black text-rose-600 leading-tight tabular-nums">
            -{formatRupiah(cogsBankFee)}
          </p>
          <p className="text-[10px] text-brand-charcoal-muted mt-1">Beban administrasi perbankan/EDC</p>
        </div>
        <div className="pt-2 border-t border-brand-beige/30 flex justify-between items-center">
          <span className="text-[10px] font-semibold text-brand-charcoal-muted">Perubahan Biaya</span>
          {renderGrowthIndicator(momGrowth.cogsPct)}
        </div>
      </div>

      {/* 3. OPEX (Operasional) */}
      <div className="bg-white p-4.5 rounded-2xl border-t-[3px] border-t-amber-500 border border-brand-beige/60 shadow-xs space-y-3 bg-gradient-to-b from-amber-50/20 via-white to-white">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-brand-charcoal-muted uppercase tracking-wider">OPEX (Beban Toko)</span>
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[18px]">
            📉
          </div>
        </div>
        <div>
          <p className="text-[20px] font-black text-brand-charcoal leading-tight tabular-nums">
            -{formatRupiah(totalOpex)}
          </p>
          <p className="text-[10px] text-brand-charcoal-muted mt-1">Pengeluaran operasional toko harian</p>
        </div>
        <div className="pt-2 border-t border-brand-beige/30 flex justify-between items-center">
          <span className="text-[10px] font-semibold text-brand-charcoal-muted">Perubahan OPEX</span>
          {renderGrowthIndicator(momGrowth.opexPct)}
        </div>
      </div>

      {/* 4. Net Profit Riil */}
      <div className="bg-white p-4.5 rounded-2xl border-t-[3px] border-t-emerald-500 border border-brand-beige/60 shadow-xs space-y-3 ring-1 ring-emerald-500/15 bg-gradient-to-b from-emerald-50/20 via-white to-emerald-50/10">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Net Profit Riil</span>
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[18px]">
            📈
          </div>
        </div>
        <div>
          <p className="text-[20px] font-black text-emerald-600 leading-tight tabular-nums">
            {formatRupiah(netProfitReal)}
          </p>
          <p className="text-[10px] text-brand-charcoal-muted mt-1">Laba bersih final setelah potongan</p>
        </div>
        <div className="pt-2 border-t border-brand-beige/30 flex justify-between items-center">
          <span className="text-[10px] font-semibold text-brand-charcoal-muted">Pertumbuhan Laba</span>
          {renderGrowthIndicator(momGrowth.netProfitPct)}
        </div>
      </div>
    </div>
  );
}
