'use client';

import React from 'react';
import { X, FileText, Info } from 'lucide-react';
import { CashierActivityLog } from '@/types/activity-log';
import { formatRupiah } from '@/lib/utils/format';

interface ActivityDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  log: CashierActivityLog | null;
}

export function ActivityDetailModal({ isOpen, onClose, log }: ActivityDetailModalProps) {
  if (!isOpen || !log) return null;

  // Resolve Activity Type Label
  const getActivityTypeLabel = (type: string) => {
    switch (type) {
      case 'TRANSACTION': return '🛒 TRANSAKSI POS KASIR';
      case 'REBALANCE': return '🔄 PEMINDAHAN SALDO (REBALANCE)';
      case 'SHIFT_START': return '🚪 PEMBUKAAN SHIFT';
      case 'SHIFT_END': return '🚪 PENUTUPAN SHIFT';
      case 'EXPENSE_ADD': return '💸 PENGELUARAN OPEX TOKO';
      case 'VOID_TRANSACTION': return '⚠️ PEMBATALAN TRANSAKSI (VOID)';
      case 'ADMIN_OVERRIDE': return '⚙️ OVERRIDE ADMIN MANUAL';
      default: return type;
    }
  };

  const getDampakDuit = (changeAmount: number) => {
    if (changeAmount > 0) return `+${formatRupiah(changeAmount)}`;
    return `-${formatRupiah(Math.abs(changeAmount))}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-white border border-brand-beige/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col z-10">
        {/* Header */}
        <div className="bg-brand-dark text-white px-5 py-4 flex items-center justify-between shrink-0 border-b border-brand-dark-hover">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-cream" />
            <div>
              <span className="text-[10px] font-black text-brand-bluegray uppercase tracking-widest">Detail Audit Log</span>
              <h3 className="font-extrabold text-[14px] uppercase tracking-wider mt-0.5 text-white">Detail Aktivitas Operasional</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors">
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-[12px] text-brand-charcoal font-semibold max-h-[75vh] overflow-y-auto font-sans">
          
          {/* Metadata Grid */}
          <div className="bg-brand-cream/30 border border-brand-beige/60 p-4 rounded-2xl space-y-2">
            <div className="flex justify-between border-b border-brand-beige/30 pb-1.5">
              <span className="text-brand-charcoal-muted">ID LOG:</span>
              <span className="text-brand-charcoal font-mono font-bold uppercase">{log.id.replace('log-', '#LOG-')}</span>
            </div>
            <div className="flex justify-between border-b border-brand-beige/30 pb-1.5">
              <span className="text-brand-charcoal-muted">Waktu Eksekusi:</span>
              <span className="text-brand-charcoal font-bold">
                {new Date(log.timestamp).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}, {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} WIB
              </span>
            </div>
            <div className="flex justify-between border-b border-brand-beige/30 pb-1.5">
              <span className="text-brand-charcoal-muted">Staf Pelaksana:</span>
              <span className="text-brand-charcoal font-bold">{log.cashierName} (ID: {log.cashierId})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-charcoal-muted">Tipe Aktivitas:</span>
              <span className="text-brand-dark font-extrabold">{getActivityTypeLabel(log.activityType)}</span>
            </div>
          </div>

          {/* Balance Impacts */}
          {log.impacts && log.impacts.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1 text-[11px] text-brand-charcoal-muted uppercase font-black tracking-wider">
                <Info className="w-3.5 h-3.5" />
                <span>Rincian Dampak Perubahan Saldo</span>
              </div>

              <div className="space-y-3">
                {log.impacts.map((imp) => (
                  <div key={imp.accountId} className="p-3 bg-brand-cream/20 border border-brand-beige/60 rounded-xl space-y-1">
                    <p className="font-extrabold text-brand-charcoal border-b border-brand-beige/30 pb-1">{imp.accountName}</p>
                    <div className="grid grid-cols-3 text-[11px] pt-1">
                      <div>
                        <span className="text-brand-charcoal-muted block">Sebelum</span>
                        <span className="font-mono text-brand-charcoal">{formatRupiah(imp.balanceBefore)}</span>
                      </div>
                      <div className="text-center">
                        <span className="text-brand-charcoal-muted block">Perubahan</span>
                        <span className={`font-mono font-extrabold ${imp.changeAmount > 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {getDampakDuit(imp.changeAmount)}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-brand-charcoal-muted block">Sesudah</span>
                        <span className="font-mono text-brand-charcoal font-bold">{formatRupiah(imp.balanceAfter)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <span className="text-[10px] text-brand-charcoal-muted uppercase font-black tracking-wider block mb-1">Catatan Staf</span>
            <div className="p-3 bg-brand-cream/20 border border-brand-beige/60 rounded-xl text-brand-charcoal italic font-medium">
              "{log.notes || 'Tidak ada catatan tambahan.'}"
            </div>
          </div>

          {/* Device Info */}
          <div className="flex justify-between text-[10px] text-brand-charcoal-muted pt-2 border-t border-brand-beige/30">
            <span>Terminal/Perangkat:</span>
            <span className="font-mono font-bold text-brand-charcoal">{log.deviceInfo || 'POS-TERMINAL-01 (192.168.1.15)'}</span>
          </div>

        </div>

        {/* Footer */}
        <div className="bg-brand-cream/20 px-5 py-3.5 border-t border-brand-beige/40 shrink-0 flex justify-end">
          <button
            onClick={onClose}
            className="py-1.5 px-4 bg-brand-dark hover:bg-brand-dark-hover text-white font-bold rounded-xl active:scale-95 transition-all text-[12px] cursor-pointer shadow-sm"
          >
            Tutup Audit
          </button>
        </div>
      </div>
    </div>
  );
}
