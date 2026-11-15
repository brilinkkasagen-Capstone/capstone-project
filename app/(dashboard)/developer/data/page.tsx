'use client';

import React, { useState } from 'react';
import { MockDataGeneratorModal } from '../components/MockDataGeneratorModal';
import { DevPageHeader } from '../components/DevPageHeader';
import { Plus, RefreshCw, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function DataSeederPage() {
  const [isSeederOpen, setIsSeederOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const handleGenerateData = async (count: number, type: string) => {
    // Simulate API seeding delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    toast.error('Sistem sekarang menggunakan database realtime! Tool suntik data lokal ini dinonaktifkan.');
  };

  const handleClearLocalStorage = async () => {
    setIsClearing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    try {
      localStorage.removeItem('pos-activity-logs');
      localStorage.removeItem('pos-staff-users');
      localStorage.removeItem('owner-mock-session');
      window.dispatchEvent(new Event('activity-logs-updated'));
      toast.success('Pembersihan LocalStorage berhasil dilakukan! Data kembali ke default.');
    } catch (e) {
      toast.error('Gagal membersihkan cache.');
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-[#FAF8F5] font-sans">
      {/* Dev Floating Hub Header */}
      <DevPageHeader
        moduleName="DATA & STORAGE"
        title="Manajemen Data & Tools"
        description="Pengelolaan data simulasi (mock data seeder), pembersih cache, dan pengujian database"
        icon={<span className="text-xs">🗄️</span>}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-cream/60 border border-brand-beige/60 text-brand-dark text-[11px] font-bold">
          Storage: Realtime DB Active
        </div>
      </DevPageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Mock Data Generator Card */}
        <div className="relative overflow-hidden rounded-2xl border-t-[3px] border-t-brand-dark border-x border-b border-brand-beige/70 bg-gradient-to-br from-brand-cream/30 via-white to-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between space-y-5">
          {/* Watermark Glyph */}
          <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[64px] opacity-[0.08] font-black leading-none">
            🗄️
          </div>

          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-brand-cream/80 text-brand-dark border border-brand-beige/70 flex items-center justify-center shrink-0 shadow-2xs text-[22px]">
                🗄️
              </div>
              <div>
                <h3 className="text-[14px] font-black text-brand-charcoal uppercase tracking-tight leading-tight">
                  Mock Data Seeder
                </h3>
                <span className="text-[10px] font-mono font-bold text-brand-charcoal/50 uppercase">Local Simulation Engine</span>
              </div>
            </div>
            <p className="text-[11.5px] text-brand-charcoal/70 leading-relaxed font-medium">
              Suntikkan kumpulan record transaksi POS dual-balance dan shift kasir fiktif secara instan untuk mensimulasikan kepadatan grafik laporan penjualan.
            </p>
          </div>
          <button
            onClick={() => setIsSeederOpen(true)}
            className="relative z-10 w-full bg-brand-dark hover:bg-brand-dark-hover text-white font-bold py-2.5 px-4 rounded-xl text-[12px] shadow-sm transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Buka Panel Seeder
          </button>
        </div>

        {/* Clear/Flush Storage Card */}
        <div className="relative overflow-hidden rounded-2xl border-t-[3px] border-t-rose-500 border-x border-b border-rose-200/80 bg-gradient-to-br from-rose-50/40 via-white to-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between space-y-5">
          {/* Watermark Glyph */}
          <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[64px] opacity-[0.08] font-black leading-none">
            🧹
          </div>

          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 border border-rose-200/70 flex items-center justify-center shrink-0 shadow-2xs text-[22px]">
                🧹
              </div>
              <div>
                <h3 className="text-[14px] font-black text-brand-charcoal uppercase tracking-tight leading-tight">
                  Factory Reset Cache
                </h3>
                <span className="text-[10px] font-mono font-bold text-rose-700/70 uppercase">LocalStorage Flush</span>
              </div>
            </div>
            <p className="text-[11.5px] text-brand-charcoal/70 leading-relaxed font-medium">
              Bersihkan seluruh data yang tersimpan di dalam browser LocalStorage (Log Aktivitas, Custom Staff, Mock Session) untuk mengembalikan sistem ke kondisi instalasi awal.
            </p>
          </div>
          <button
            onClick={handleClearLocalStorage}
            disabled={isClearing}
            className="relative z-10 w-full border border-rose-300 hover:bg-rose-50 text-rose-700 font-bold py-2.5 px-4 rounded-xl text-[12px] transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" />
            {isClearing ? 'Membersihkan...' : 'Reset Seluruh Cache'}
          </button>
        </div>
      </div>

      {/* Generator Modal Component */}
      <MockDataGeneratorModal
        isOpen={isSeederOpen}
        onClose={() => setIsSeederOpen(false)}
        onGenerate={handleGenerateData}
      />
    </div>
  );
}
