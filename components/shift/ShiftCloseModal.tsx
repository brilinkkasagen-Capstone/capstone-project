'use client'

import { useState } from 'react'
import { closeShift } from '@/lib/actions/shift.actions'
import { parseRupiah, formatRupiah } from '@/lib/utils/format'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'

interface ShiftCloseModalProps {
  shiftId: string
  expectedCash: number
  onSuccess: () => void
  onCancel: () => void
}

export function ShiftCloseModal({ shiftId, expectedCash, onSuccess, onCancel }: ShiftCloseModalProps) {
  const [closingCashRaw, setClosingCashRaw] = useState('')
  const [loading, setLoading] = useState(false)
  const queryClient = useQueryClient()

  const closingCash = parseRupiah(closingCashRaw)
  const discrepancy = closingCashRaw !== '' ? closingCash - expectedCash : null

  const handleCloseShift = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!closingCashRaw) {
      toast.error('Masukkan saldo kas fisik akhir')
      return
    }

    setLoading(true)
    try {
      const result = await closeShift(shiftId, closingCash)
      if (!result.success) {
        toast.error('Gagal Tutup Shift', { description: result.error })
        return
      }

      toast.success('Shift Berhasil Ditutup!', {
        description: discrepancy && discrepancy !== 0
          ? `Selisih kas: ${formatRupiah(discrepancy)}`
          : 'Kas sesuai 100%',
      })
      queryClient.invalidateQueries({ queryKey: ['shift'] })
      onSuccess()
    } catch {
      toast.error('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/60 backdrop-blur-sm">
      <div className="bg-[#FAF8F5] rounded-2xl p-6 border border-brand-beige max-w-md w-full animate-fade-in shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-brand-terracotta/10 border border-brand-terracotta/20 flex items-center justify-center">
            <svg className="w-6 h-6 text-brand-terracotta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-brand-charcoal">Closing / Tutup Shift</h2>
            <p className="text-brand-bluegray text-xs mt-0.5">Rekonsiliasi kas fisik di laci</p>
          </div>
        </div>

        <form onSubmit={handleCloseShift} className="space-y-4">
          <div className="bg-brand-cream/60 rounded-xl p-4 border border-brand-beige space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-brand-bluegray">Kas yang Diharapkan Sistem</span>
              <span className="text-brand-charcoal font-bold rupiah">{formatRupiah(expectedCash)}</span>
            </div>
            <p className="text-brand-bluegray/70 text-xs">(Kas awal + Cash In - Cash Out)</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-brand-charcoal mb-2">
              Kas Fisik Riil di Laci (Rp)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={closingCashRaw}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^0-9]/g, '')
                setClosingCashRaw(raw ? Number(raw).toLocaleString('id-ID') : '')
              }}
              placeholder="Hitung dan input total uang laci..."
              required
              className="w-full px-4 py-3 bg-white border border-brand-beige rounded-xl text-brand-charcoal text-lg font-mono placeholder-brand-bluegray/50 focus:outline-none focus:ring-2 focus:ring-brand-dark/30 transition-all"
            />
          </div>

          {discrepancy !== null && (
            <div className={`p-4 rounded-xl border text-sm ${
              discrepancy === 0
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : discrepancy > 0
                ? 'bg-brand-dark/5 border-brand-dark/20 text-brand-dark'
                : 'bg-brand-terracotta/5 border-brand-terracotta/20 text-brand-terracotta'
            }`}>
              <div className="flex justify-between font-semibold">
                <span>Selisih Kas:</span>
                <span className="rupiah">
                  {discrepancy > 0 ? `+${formatRupiah(discrepancy)} (Surplus)` :
                   discrepancy < 0 ? `${formatRupiah(discrepancy)} (Defisit)` :
                   'Sesuai 100%'}
                </span>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 px-4 bg-brand-cream border border-brand-beige text-brand-charcoal font-semibold rounded-xl hover:bg-brand-beige/40 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-brand-terracotta hover:bg-[#A5634A] text-white font-bold rounded-xl disabled:opacity-50 transition-all shadow-lg shadow-brand-terracotta/20"
            >
              {loading ? 'Memproses...' : 'Tutup Shift'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
