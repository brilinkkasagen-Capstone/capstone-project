'use client'

import { useState } from 'react'
import { formatRupiah, formatDateTime } from '@/lib/utils/format'
import { useAuth } from '@/lib/hooks/useAuth'

const TYPE_LABELS: Record<string, string> = {
  setor_tunai: 'Setor Tunai',
  tarik_tunai: 'Tarik Tunai',
  ppob: 'PPOB / Tagihan',
  pulsa: 'Pulsa / Data',
  transfer_internal: 'Transfer Internal',
  cash_drop: 'Cash Drop',
}

export interface ReceiptData {
  transaction_number?: string
  type: string
  nominal: number
  fee_amount: number
  modal_price: number
  sell_price: number
  profit: number
  customer_name?: string
  customer_phone?: string
  [key: string]: unknown
}

interface TransactionReceiptProps {
  data: ReceiptData
  onClose: () => void
}

export function TransactionReceipt({ data, onClose }: TransactionReceiptProps) {
  const { profile } = useAuth()
  const isPPOB = ['ppob', 'pulsa'].includes(data.type)
  const isOwnerOrDev = profile?.role === 'owner' || profile?.role === 'developer'
  const [fallbackId] = useState(() => 'TXN-' + Date.now())
  const now = new Date()

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/60 backdrop-blur-xs no-print">
      <div className="bg-[#FAF8F5] rounded-2xl shadow-2xl w-full max-w-sm border border-brand-beige animate-fade-in">
        {/* Header */}
        <div className="p-6 text-center border-b border-brand-beige/60">
          <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3 shadow-2xs">
            <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-brand-dark">Transaksi Berhasil</h2>
          <p className="text-brand-charcoal/60 text-sm mt-1">{formatDateTime(now)}</p>
        </div>

        {/* Receipt Body */}
        <div className="p-6 space-y-3">
          <div className="text-center mb-4">
            <p className="text-xs text-brand-charcoal/50 uppercase tracking-wider">No. Transaksi</p>
            <p className="text-brand-dark font-mono font-bold text-lg mt-1">{data.transaction_number ?? fallbackId}</p>
          </div>

          <div className="bg-brand-cream/50 rounded-xl p-4 space-y-2.5 border border-brand-beige">
            <div className="flex justify-between text-sm">
              <span className="text-brand-charcoal/60">Jenis</span>
              <span className="text-brand-charcoal font-medium">{TYPE_LABELS[data.type] ?? data.type}</span>
            </div>
            {!isPPOB ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-brand-charcoal/60">Nominal</span>
                  <span className="text-brand-charcoal font-semibold rupiah">{formatRupiah(data.nominal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-brand-charcoal/60">Biaya Admin</span>
                  <span className="text-brand-charcoal font-semibold rupiah">{formatRupiah(data.fee_amount)}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-brand-charcoal/60">Harga Jual</span>
                  <span className="text-brand-charcoal font-semibold rupiah">{formatRupiah(data.sell_price)}</span>
                </div>
              </>
            )}
            {data.customer_name && (
              <div className="flex justify-between text-sm">
                <span className="text-brand-charcoal/60">Nasabah</span>
                <span className="text-brand-charcoal font-medium">{data.customer_name}</span>
              </div>
            )}
          </div>

          {/* Total */}
          <div className="bg-brand-dark rounded-xl p-4 text-white shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-brand-bluegray font-semibold text-sm">Total Dibayar</span>
              <span className="text-white font-bold text-xl rupiah">
                {formatRupiah(isPPOB ? data.sell_price : data.nominal + data.fee_amount)}
              </span>
            </div>
            {isOwnerOrDev && (
              <div className="flex justify-between items-center mt-1 pt-1 border-t border-white/10">
                <span className="text-brand-bluegray text-xs">Laba Toko (Komisi Bersih)</span>
                <span className="text-emerald-300 font-semibold text-sm rupiah">+{formatRupiah(data.profit)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 flex gap-3 border-t border-brand-beige/60">
          <button
            id="btn-print-receipt"
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 bg-brand-cream hover:bg-brand-beige text-brand-dark font-bold rounded-xl transition-colors text-sm flex items-center justify-center gap-2 border border-brand-beige"
          >
            <svg className="w-4 h-4 text-brand-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Cetak Struk
          </button>
          <button
            id="btn-close-receipt"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 bg-brand-terracotta hover:bg-brand-terracotta-hover text-white font-bold rounded-xl transition-colors text-sm shadow-sm"
          >
            Transaksi Baru
          </button>
        </div>
      </div>
    </div>
  )
}
