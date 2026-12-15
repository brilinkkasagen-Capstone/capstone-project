'use client';

import { Glyph } from '@/components/common/Glyph'
import React from 'react';
import { RefactoredOwnerTransaction } from '@/types/owner-transaction';
import { formatRupiah } from '@/lib/utils/format';
import { CreditCard, Eye } from 'lucide-react';

interface OwnerTransactionTableProps {
  transactions: RefactoredOwnerTransaction[];
  onSelectRow: (tx: RefactoredOwnerTransaction) => void;
  exportAction?: React.ReactNode;
}

export function OwnerTransactionTable({
  transactions,
  onSelectRow,
  exportAction,
}: OwnerTransactionTableProps) {
  
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }) + ' WIB';
  };

  // Determine audit status and badges
  const getAuditBadge = (tx: RefactoredOwnerTransaction) => {
    if (tx.netProfit <= 0 || tx.hasAnomaly) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
          <Glyph e="🔴" className="mr-1" /> Anomali Margin
        </span>
      );
    }
    
    // Check if it has a discount applied (e.g. noted in note)
    if (tx.anomalyNote?.toLowerCase().includes('diskon') || tx.anomalyNote === 'DISCOUNT') {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
          <Glyph e="🟡" className="mr-1" /> Diskon Admin
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <Glyph e="🟢" className="mr-1" /> OK
      </span>
    );
  };

  return (
    <div className="bg-white rounded-2xl md:rounded-2xl border border-brand-beige/70 shadow-sm overflow-hidden flex flex-col font-sans">
      {/* Title Header — Block Abu-abu / Brand Dark (Gaya Audit Trail Dashboard) */}
      <div className="bg-brand-dark text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-dark-hover">
        <div>
          <span className="text-[10px] font-black text-brand-bluegray uppercase tracking-widest block">Audit Trail Real-time</span>
          <h3 className="font-extrabold text-[14px] uppercase tracking-wider mt-0.5 text-white">
            Log Riwayat Transaksi & Margin Kasir (Real-Time Feed)
          </h3>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-bold text-white/90 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
            {transactions.length} Transaksi Terfilter
          </span>
          {exportAction}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-[12px]">
          <thead>
            <tr className="bg-brand-cream/35 border-b border-brand-beige/70 text-brand-charcoal-muted font-extrabold uppercase tracking-wider text-[10px]">
              <th className="px-5 py-3.5 border-r border-brand-beige/40">Waktu & ID</th>
              <th className="px-5 py-3.5 border-r border-brand-beige/40">Layanan & EDC</th>
              <th className="px-5 py-3.5 border-r border-brand-beige/40">Kasir</th>
              <th className="px-5 py-3.5 text-right border-r border-brand-beige/40">Nominal Transaksi</th>
              <th className="px-5 py-3.5 text-right border-r border-brand-beige/40">Rincian Laba (Admin - Biaya Bank)</th>
              <th className="px-5 py-3.5 text-center border-r border-brand-beige/40">Status Audit</th>
              <th className="px-5 py-3.5 text-center">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-cream-light/60 font-medium text-brand-charcoal-muted">
            {transactions.length > 0 ? (
              transactions.map((tx) => (
                <tr 
                  key={tx.id} 
                  onClick={() => onSelectRow(tx)}
                  className="hover:bg-brand-cream-light/30 transition-colors cursor-pointer group"
                >
                  {/* Waktu & ID */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="font-bold text-brand-charcoal">{formatTime(tx.createdAt)}</div>
                    <div className="text-[10px] text-brand-charcoal-muted mt-0.5">{formatDate(tx.createdAt)}</div>
                    <div className="text-[9.5px] font-mono text-brand-charcoal-muted mt-0.5 select-all">ID: {tx.transactionNumber}</div>
                  </td>

                  {/* Layanan & EDC */}
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <div className="font-bold text-brand-charcoal">{tx.serviceName}</div>
                    <div className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-brand-dark/10 text-[10px] font-bold text-brand-dark border border-brand-dark/20">
                      <CreditCard className="w-3 h-3 text-brand-dark" />
                      <span>{tx.sourceAccountName}</span>
                    </div>
                  </td>

                  {/* Kasir */}
                  <td className="px-5 py-3.5 whitespace-nowrap font-bold text-brand-charcoal">
                    {tx.cashierName}
                  </td>

                  {/* Nominal Transaksi */}
                  <td className="px-5 py-3.5 text-right font-extrabold text-brand-charcoal font-mono">
                    {formatRupiah(tx.amount)}
                  </td>

                  {/* Margin Breakdown Column */}
                  <td className="px-5 py-3.5 text-right font-mono whitespace-nowrap">
                    <div className="text-[10px] text-brand-charcoal-muted font-bold">
                      {formatRupiah(tx.customerAdminFee)} - {formatRupiah(tx.bankFee)}
                    </div>
                    <div className={`font-extrabold text-[12px] mt-0.5 ${tx.netProfit > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      = {tx.netProfit >= 0 ? '+' : ''}{formatRupiah(tx.netProfit)}
                    </div>
                  </td>

                  {/* Status Audit Badge */}
                  <td className="px-5 py-3.5 text-center whitespace-nowrap">
                    {getAuditBadge(tx)}
                  </td>

                  {/* Detail Arrow / Eye */}
                  <td className="px-5 py-3.5 text-center">
                    <span className="inline-flex p-1 rounded-lg border border-brand-beige/60 bg-white group-hover:bg-brand-dark group-hover:text-white group-hover:border-brand-dark text-brand-charcoal-muted shadow-xs transition-all">
                      <Eye className="w-3.5 h-3.5" />
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-brand-charcoal-muted">
                  <div className="font-bold text-[13px]">Tidak ada transaksi ditemukan</div>
                  <div className="text-[10px] mt-0.5">Sesuaikan filter pencarian atau parameter penyaringan Anda</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
