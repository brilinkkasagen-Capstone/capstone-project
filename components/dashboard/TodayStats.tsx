'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatRupiah } from '@/lib/utils/format'

export function TodayStats() {
  const supabase = createClient()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats', 'today'],
    queryFn: async () => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { data, error } = await supabase
        .from('transactions')
        .select('nominal, profit_amount, fee_amount, type')
        .eq('is_deleted', false)
        .eq('status', 'success')
        .gte('created_at', today.toISOString())

      if (error) throw error

      const totalNominal = data?.reduce((s, t) => s + Number(t.nominal), 0) ?? 0
      const totalProfit = data?.reduce((s, t) => s + Number(t.profit_amount), 0) ?? 0
      const count = data?.length ?? 0

      return { totalNominal, totalProfit, count }
    },
    refetchInterval: 60000,
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => <div key={i} className="h-24 rounded-xl animate-shimmer" />)}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white border border-brand-beige/60 rounded-xl p-4 shadow-xs">
        <p className="text-brand-charcoal-muted text-xs font-medium uppercase tracking-wide">Transaksi Hari Ini</p>
        <p className="text-brand-charcoal text-2xl font-bold mt-1">{stats?.count ?? 0}</p>
        <p className="text-brand-charcoal-muted text-xs mt-1">total transaksi berhasil</p>
      </div>
      <div className="bg-white border border-brand-beige/60 rounded-xl p-4 shadow-xs">
        <p className="text-brand-charcoal-muted text-xs font-medium uppercase tracking-wide">Volume Transaksi</p>
        <p className="text-brand-charcoal text-xl font-bold mt-1 rupiah">{formatRupiah(stats?.totalNominal ?? 0)}</p>
        <p className="text-brand-charcoal-muted text-xs mt-1">nominal hari ini</p>
      </div>
      <div className="bg-brand-cream-light border border-brand-beige rounded-xl p-4 shadow-xs">
        <p className="text-emerald-700 text-xs font-medium uppercase tracking-wide">Laba Hari Ini</p>
        <p className="text-emerald-800 text-xl font-bold mt-1 rupiah">{formatRupiah(stats?.totalProfit ?? 0)}</p>
        <p className="text-emerald-700/80 text-xs mt-1">fee + margin PPOB</p>
      </div>
    </div>
  )
}
