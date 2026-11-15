'use client';

import React from 'react';
import { Plus, ArrowRightLeft } from 'lucide-react';
import { CustomSelect } from '@/components/ui/CustomSelect';

interface AccountToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  typeFilter: string;
  onTypeFilterChange: (type: string) => void;
  onAddAccount?: () => void;
  onRebalance?: () => void;
}

export function AccountToolbar({
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onAddAccount,
  onRebalance,
}: AccountToolbarProps) {
  return (
    <div className="bg-white p-3.5 rounded-3xl border border-brand-beige/60 shadow-xs flex flex-col md:flex-row items-stretch md:items-center gap-3 font-sans">
      {/* Search Input */}
      <div className="relative flex-1">
        <input
          type="text"
          placeholder="Cari nama rekening, nomor akun, TID, atau bank..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-3 pr-4 py-2 bg-brand-cream-light/40 border border-brand-beige rounded-xl text-[12px] outline-none focus:bg-white focus:border-brand-dark text-brand-charcoal font-semibold"
        />
      </div>

      {/* Filter Dropdown */}
      <CustomSelect
        label="Tipe Akun"
        value={typeFilter}
        onChange={(v) => onTypeFilterChange(v)}
        minWidth="170px"
        options={[
          { value: 'ALL', label: 'Semua Jenis Akun' },
          { value: 'CASH_DRAWER', label: 'Kas Laci Tunai' },
          { value: 'BANK_ACCOUNT', label: 'Rekening Bank' },
          { value: 'EDC_MERCHANT', label: 'Mesin EDC Merchant' },
        ]}
      />

      {/* Action Buttons */}
      <div className="flex items-center gap-2 shrink-0">
        {onRebalance && (
          <button
            type="button"
            onClick={onRebalance}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 py-2 px-3.5 bg-brand-cream/60 border border-brand-beige hover:bg-brand-dark hover:border-brand-dark hover:text-white text-brand-charcoal text-[12px] font-bold rounded-xl active:scale-95 transition-all cursor-pointer shadow-2xs group"
            title="Fast rebalance likuiditas kas laci dan rekening bank"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-brand-charcoal-muted group-hover:text-white transition-colors" />
            <span>Rebalancing</span>
          </button>
        )}

        {onAddAccount && (
          <button
            type="button"
            onClick={onAddAccount}
            className="flex-1 md:flex-none flex items-center justify-center gap-1.5 py-2 px-4 bg-brand-terracotta hover:bg-brand-terracotta-hover text-white text-[12px] font-extrabold rounded-xl active:scale-95 transition-all cursor-pointer shadow-2xs"
            title="Daftarkan rekening bank atau EDC baru"
          >
            <Plus className="w-4 h-4" />
            <span>Daftar Akun Baru</span>
          </button>
        )}
      </div>
    </div>
  );
}
