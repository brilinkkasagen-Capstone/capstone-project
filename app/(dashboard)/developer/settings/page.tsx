'use client';

import React, { useState, useEffect } from 'react';
import { FeatureFlagToggle } from '../components/FeatureFlagToggle';
import { DevPageHeader } from '../components/DevPageHeader';
import { ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import type { FeatureFlag } from '../types/developer';

const DEFAULT_FLAGS: FeatureFlag[] = [
  {
    id: 'flag-1',
    key: 'ai_liquidity_advisor',
    name: 'AI Business Liquidity Advisor',
    description: 'Menampilkan widget analisa likuiditas otomatis berbasis AI pada dashboard utama Owner.',
    isEnabled: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'flag-2',
    key: 'fast_rebalance_pos',
    name: 'Fast Rebalance POS Flow',
    description: 'Mengaktifkan pintasan satu-klik untuk penyeimbangan saldo digital di halaman kasir.',
    isEnabled: false,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'flag-3',
    key: 'strict_shift_lock',
    name: 'Strict Cashier Shift Enforcement',
    description: 'Memblokir secara keras kasir yang mencoba bertransaksi tanpa membuka shift kerja terlebih dahulu.',
    isEnabled: true,
    updatedAt: new Date().toISOString(),
  },
];

export default function FeatureFlagsPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('pos-feature-flags');
    if (stored) {
      try {
        setFlags(JSON.parse(stored));
      } catch (e) {
        setFlags(DEFAULT_FLAGS);
      }
    } else {
      setFlags(DEFAULT_FLAGS);
      localStorage.setItem('pos-feature-flags', JSON.stringify(DEFAULT_FLAGS));
    }
  }, []);

  const handleToggleFlag = async (toggled: FeatureFlag) => {
    // Simulate minor network sync delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    const updated = flags.map((f) => {
      if (f.key === toggled.key) {
        return { ...f, isEnabled: !f.isEnabled, updatedAt: new Date().toISOString() };
      }
      return f;
    });

    setFlags(updated);
    localStorage.setItem('pos-feature-flags', JSON.stringify(updated));
    // Dispatch custom event for real-time listener updates
    window.dispatchEvent(new Event('feature-flags-updated'));
    toast.success(`Feature Flag [${toggled.key}] berhasil diperbarui!`);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-[#FAF8F5] font-sans">
      {/* Dev Floating Hub Header */}
      <DevPageHeader
        moduleName="CONFIG & FLAGS"
        title="Pengaturan & Fitur Sistem"
        description="Pengontrol sakelar fitur dinamis (feature flags), mode perbaikan, dan variabel lingkungan"
        icon={<span className="text-xs">🎚️</span>}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-cream/60 border border-brand-beige/60 text-brand-dark text-[11px] font-bold">
          Flags: {flags.filter(f => f.isEnabled).length} / {flags.length} Aktif
        </div>
      </DevPageHeader>

      <div className="max-w-2xl bg-white border border-brand-beige/60 rounded-2xl shadow-sm overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-dark via-brand-terracotta to-brand-dark/40" />

        {/* Card Header */}
        <div className="p-5 border-b border-brand-beige/40 flex items-center gap-3 bg-white">
          <div className="w-1.5 h-6 rounded-full bg-brand-terracotta shrink-0" />
          <div className="w-9 h-9 rounded-xl bg-brand-cream/80 border border-brand-beige/60 flex items-center justify-center text-brand-dark shrink-0 shadow-2xs text-[18px]">
            🎚️
          </div>
          <div>
            <h3 className="text-[13.5px] font-black text-brand-charcoal uppercase tracking-tight leading-tight">
              Feature Toggle Registry
            </h3>
            <p className="text-[10.5px] text-brand-charcoal/60 mt-0.5 font-medium">
              Daftar konfigurasi dinamis yang aktif pada cluster saat ini
            </p>
          </div>
        </div>

        {/* Flags List */}
        <div className="p-5 divide-y divide-brand-beige/20">
          {flags.map((flag) => (
            <FeatureFlagToggle
              key={flag.id}
              flag={flag}
              onToggle={handleToggleFlag}
            />
          ))}
          {flags.length === 0 && (
            <div className="text-center py-6 text-brand-charcoal/60 font-bold text-[12px]">
              Tidak ada feature flag terdaftar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
