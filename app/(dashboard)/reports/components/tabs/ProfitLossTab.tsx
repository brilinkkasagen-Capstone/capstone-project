'use client';

import React from 'react';
import { formatRupiah } from '@/lib/utils/format';
import { OpexBreakdownItem } from '../../types/report';
import { FileText, TrendingUp, DollarSign } from 'lucide-react';

interface ProfitLossTabProps {
  customerAdminIncome: number;
  cogsBankFee: number;
  grossProfit: number;
  opexItems: OpexBreakdownItem[];
  totalOpex: number;
  netProfitReal: number;
}

export function ProfitLossTab({
  customerAdminIncome,
  cogsBankFee,
  grossProfit,
  opexItems,
  totalOpex,
  netProfitReal,
}: ProfitLossTabProps) {
  return (
    <div className="bg-white rounded-2xl md:rounded-3xl border border-brand-beige/70 shadow-sm overflow-hidden flex flex-col font-sans">
      {/* Title Header — Block Brand Dark pada bagian teks: Laporan Laba-Rugi Statement (P&L) */}
      <div className="bg-brand-dark text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-dark-hover">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
            <FileText className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <span className="text-[10px] font-black text-brand-bluegray uppercase tracking-widest block">Ringkasan Finansial</span>
            <h3 className="font-extrabold text-[14px] uppercase tracking-wider mt-0.5 text-white">
              Laporan Laba-Rugi Statement (P&L)
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-white/90 bg-white/10 px-3 py-1 rounded-xl border border-white/15">
            Akrual Riil
          </span>
        </div>
      </div>

      <div className="overflow-x-auto p-4 sm:p-5">
        <table className="w-full text-left border-collapse text-[12px]">
          <thead>
            <tr className="bg-brand-cream/35 border-b border-brand-beige/70 text-brand-charcoal-muted font-bold uppercase tracking-wider text-[11px]">
              <th className="px-4 py-3.5 text-left text-brand-charcoal font-extrabold">Deskripsi Rekening Akun</th>
              <th className="px-4 py-3.5 text-right text-emerald-700 font-extrabold">Nominal Pendapatan</th>
              <th className="px-4 py-3.5 text-right text-rose-600 font-extrabold">Beban / Pengeluaran</th>
              <th className="px-4 py-3.5 text-right text-brand-charcoal font-black">Subtotal (Rp)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-cream-light/60 font-medium text-brand-charcoal">
            {/* 1. Pendapatan */}
            <tr className="hover:bg-brand-cream-light/30">
              <td className="px-4 py-3.5 font-bold text-brand-charcoal">Total Pendapatan Admin Pelanggan</td>
              <td className="px-4 py-3.5 text-right text-emerald-600 font-bold">
                +{formatRupiah(customerAdminIncome)}
              </td>
              <td className="px-4 py-3.5 text-right text-brand-charcoal-muted/40">-</td>
              <td className="px-4 py-3.5 text-right text-brand-charcoal font-bold">
                {formatRupiah(customerAdminIncome)}
              </td>
            </tr>

            {/* 2. COGS */}
            <tr className="hover:bg-brand-cream-light/30">
              <td className="px-4 py-3.5 font-bold text-brand-charcoal">Biaya Administrasi Bank (COGS)</td>
              <td className="px-4 py-3.5 text-right text-brand-charcoal-muted/40">-</td>
              <td className="px-4 py-3.5 text-right text-rose-500 font-bold">
                -{formatRupiah(cogsBankFee)}
              </td>
              <td className="px-4 py-3.5 text-right text-rose-500 font-bold">
                -{formatRupiah(cogsBankFee)}
              </td>
            </tr>

            {/* 3. Gross Profit */}
            <tr className="bg-[#FAF8F5] font-bold border-y border-brand-beige/60">
              <td className="px-4 py-3.5 font-extrabold text-brand-charcoal text-[12.5px] uppercase">Laba Kotor (Gross Profit)</td>
              <td className="px-4 py-3.5 text-right text-brand-charcoal-muted/40">-</td>
              <td className="px-4 py-3.5 text-right text-brand-charcoal-muted/40">-</td>
              <td className="px-4 py-3.5 text-right text-brand-charcoal font-black text-[13px]">
                {formatRupiah(grossProfit)}
              </td>
            </tr>

            {/* 4. OPEX Breakdown */}
            <tr>
              <td colSpan={4} className="px-4 py-2 bg-brand-cream-light/40 text-[10.5px] font-black text-brand-charcoal-muted uppercase tracking-widest">
                Rincian Biaya Operasional (OPEX)
              </td>
            </tr>
            {opexItems.map((item, idx) => (
              <tr key={idx} className="hover:bg-brand-cream-light/30">
                <td className="px-4 py-3 pl-8 text-brand-charcoal-muted">Beban {item.categoryName}</td>
                <td className="px-4 py-3 text-right text-brand-charcoal-muted/40">-</td>
                <td className="px-4 py-3 text-right text-rose-500 font-medium">
                  -{formatRupiah(item.amount)}
                </td>
                <td className="px-4 py-3 text-right text-brand-charcoal-muted">
                  -{formatRupiah(item.amount)}
                </td>
              </tr>
            ))}

            {/* 5. Total OPEX */}
            <tr className="bg-[#FAF8F5] font-bold">
              <td className="px-4 py-3.5 font-extrabold text-brand-charcoal pl-6">Total Beban Operasional (OPEX)</td>
              <td className="px-4 py-3.5 text-right text-brand-charcoal-muted/40">-</td>
              <td className="px-4 py-3.5 text-right text-rose-500 font-black">
                -{formatRupiah(totalOpex)}
              </td>
              <td className="px-4 py-3.5 text-right text-rose-500 font-black">
                -{formatRupiah(totalOpex)}
              </td>
            </tr>

            {/* 6. Net Profit Riil */}
            <tr className="bg-emerald-500/10 font-bold border-t-2 border-emerald-500">
              <td className="px-4 py-4 font-black text-emerald-800 text-[13px] uppercase tracking-wide">
                Laba Bersih Riil (Net Profit)
              </td>
              <td className="px-4 py-4 text-right text-brand-charcoal-muted/40">-</td>
              <td className="px-4 py-4 text-right text-brand-charcoal-muted/40">-</td>
              <td className="px-4 py-4 text-right text-emerald-600 font-black text-[15px]">
                {formatRupiah(netProfitReal)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
