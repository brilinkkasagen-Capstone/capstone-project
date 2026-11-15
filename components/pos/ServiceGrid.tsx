'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Layers } from 'lucide-react';
import { getServices } from '@/lib/actions/service.actions';

import type { CashflowType, AdminFeeRule } from '@/app/(dashboard)/services/types/catalog-master';

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  icon: string;  // emoji string
  category: string;
  adminFee: number;
  bankFee: number;
  cashflowType?: CashflowType;
  adminFeeRule?: AdminFeeRule;
  adminFeeEditable?: boolean;
  minAdminFee?: number;
  maxAdminFee?: number;
  requiresCustomerRef?: boolean;
  customerRefLabel?: string;
  rawService?: any;
}

interface ServiceGridProps {
  selectedServiceId: string | null;
  onSelect: (service: ServiceItem) => void;
}

export function ServiceGrid({ selectedServiceId, onSelect }: ServiceGridProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('Semua');

  const { data: dbServices = [], isLoading } = useQuery({
    queryKey: ['pos-services'],
    queryFn: async () => {
      const res = await getServices();
      if (res.success && res.data) {
        return res.data;
      }
      return [];
    }
  });

  const services = useMemo<ServiceItem[]>(() => {
    return dbServices.map((s: any) => {
      const categoryName = s.service_categories?.name || 'Lainnya';
      
      let icon = '🔄'; // default: transfer/mutasi
      const nameLower = s.name.toLowerCase();
      
      if (nameLower.includes('tarik')) {
        icon = '💳'; // tarik tunai
      } else if (nameLower.includes('setor')) {
        icon = '💰'; // setor tunai
      } else if (nameLower.includes('transfer')) {
        icon = '🏦'; // transfer bank
      } else if (nameLower.includes('pln') || nameLower.includes('listrik') || nameLower.includes('token')) {
        icon = '⚡'; // PLN/listrik
      } else if (nameLower.includes('pulsa') || nameLower.includes('paket') || nameLower.includes('kuota') || nameLower.includes('hp')) {
        icon = '📱'; // pulsa/data
      } else if (nameLower.includes('pdam') || nameLower.includes('air')) {
        icon = '💧'; // air/PDAM
      } else if (nameLower.includes('wallet') || nameLower.includes('dana') || nameLower.includes('gopay') || nameLower.includes('ovo') || nameLower.includes('shopee')) {
        icon = '👛'; // dompet digital
      } else if (nameLower.includes('cashback') || nameLower.includes('laci')) {
        icon = '🪙'; // kas laci
      }

      // Infer defaults if missing in legacy database rows
      let cashflowType = s.cashflow_type;
      if (!cashflowType) {
        if (nameLower.includes('setor')) cashflowType = 'ADD_CASH';
        else if (nameLower.includes('tarik')) cashflowType = 'REDUCE_CASH';
        else cashflowType = 'MUTATION_ONLY';
      }

      let adminFeeRule = s.admin_fee_rule;
      if (!adminFeeRule) {
        if (nameLower.includes('setor')) adminFeeRule = 'MANDATORY_CASH';
        else if (nameLower.includes('tarik')) adminFeeRule = 'FLEXIBLE';
        else adminFeeRule = 'MANDATORY_DEDUCTED';
      }

      let requiresCustomerRef = s.requires_customer_ref;
      if (requiresCustomerRef === undefined || requiresCustomerRef === null) {
        requiresCustomerRef = !nameLower.includes('tarik');
      }

      let bankFee = Number(s.flat_bank_fee_cogs || 0);
      if (s.fee_type === 'TIERED' && s.service_fee_tiers && s.service_fee_tiers.length > 0) {
        bankFee = Number(s.service_fee_tiers[0].bank_fee_cogs || 0);
      }

      return {
        id: s.id,
        name: s.name,
        description: s.service_code,
        icon,
        category: categoryName,
        adminFee: Number(s.flat_customer_admin || 0),
        bankFee,
        cashflowType,
        adminFeeRule,
        adminFeeEditable: s.admin_fee_editable !== false,
        minAdminFee: Number(s.min_admin_fee || 0),
        maxAdminFee: Number(s.max_admin_fee || 50000),
        requiresCustomerRef,
        customerRefLabel: s.customer_ref_label || (nameLower.includes('transfer') ? 'Nomor Rekening Tujuan' : 'ID Pelanggan / No. Meter PLN'),
        rawService: s,
      };
    });
  }, [dbServices]);

  const categories = useMemo<string[]>(() => {
    const list = new Set<string>();
    list.add('Semua');
    services.forEach((s) => list.add(s.category));
    return Array.from(list);
  }, [services]);

  const getCategoryColorClass = (cat: string) => {
    if (cat === 'Semua') return 'bg-brand-cream text-brand-charcoal';
    const catLower = cat.toLowerCase();
    if (catLower.includes('perbankan') || catLower.includes('bri') || catLower.includes('bank') || catLower.includes('transfer')) {
      return 'bg-brand-dark/15 text-brand-dark';
    }
    if (catLower.includes('ppob') || catLower.includes('pulsa') || catLower.includes('listrik')) {
      return 'bg-brand-terracotta/15 text-brand-terracotta';
    }
    if (catLower.includes('kios') || catLower.includes('barang')) {
      return 'bg-brand-beige text-brand-dark';
    }
    return 'bg-brand-bluegray/25 text-brand-dark';
  };

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchCat = activeCategory === 'Semua' || s.category === activeCategory;
      const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                          s.description.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [services, activeCategory, search]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 py-8 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-dark border-t-transparent" />
        <span className="text-xs text-brand-charcoal/60 font-semibold">Memuat katalog layanan...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0 rounded-2xl border border-brand-beige overflow-hidden shadow-sm">
      {/* Section Header */}
      <div className="flex items-center gap-2.5 px-5 py-4 bg-brand-dark">
        <div className="w-1 h-4 rounded-full bg-brand-terracotta" />
        <h2 className="text-[13px] font-black uppercase tracking-wider text-white/90">Pilih Jenis Layanan</h2>
      </div>

      <div className="p-4 bg-[#FAF8F5] flex flex-col gap-4">
        {/* Search */}
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 h-4 w-4 text-brand-charcoal/40 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari layanan..."
            className="w-full rounded-xl border border-brand-beige bg-white py-2.5 pl-10 pr-4 text-[14px] text-brand-charcoal placeholder:text-brand-charcoal/40 focus:border-brand-dark focus:bg-white focus:outline-none focus:shadow-[0_0_0_3px_rgba(83,105,114,0.12)] transition-all"
          />
        </div>

        {/* Category Filter Chips */}
        {categories.length > 1 && (
          <div className="flex items-center gap-2 flex-wrap">
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`
                    group relative inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[12px] font-bold
                    transition-all duration-200 ease-out
                    ${isActive
                      ? 'bg-gradient-to-b from-brand-dark to-[#45575F] text-white shadow-[0_2px_8px_rgba(83,105,114,0.35),inset_0_1px_0_rgba(255,255,255,0.12)] scale-[1.03]'
                      : 'bg-white/80 backdrop-blur-sm border border-brand-beige/80 text-brand-charcoal/70 shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:border-brand-dark/30 hover:bg-white hover:shadow-[0_3px_12px_rgba(83,105,114,0.12)] hover:scale-[1.02] hover:text-brand-charcoal active:scale-[0.98]'
                    }
                  `}
                >
                  {/* Active indicator dot */}
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-terracotta shadow-[0_0_6px_rgba(184,116,88,0.6)] animate-pulse" />
                  )}
                  <span>{cat}</span>
                  {/* Subtle bottom accent bar for active */}
                  {isActive && (
                    <span className="absolute -bottom-px left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-brand-terracotta/60 via-brand-terracotta to-brand-terracotta/60" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((service) => {
              const isSelected = selectedServiceId === service.id;
              return (
                <button
                  key={service.id}
                  onClick={() => onSelect(service)}
                  className={`group relative flex flex-col items-start gap-2.5 rounded-xl border-2 p-4 text-left transition-all ${
                    isSelected
                      ? 'border-brand-dark bg-white shadow-sm ring-2 ring-brand-dark/10'
                      : 'border-brand-beige/60 bg-white hover:border-brand-bluegray hover:shadow-sm'
                  }`}
                >
                  {/* Selected checkmark */}
                  {isSelected && (
                    <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-dark">
                      <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  )}

                  {/* Icon */}
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-[22px] ${
                    isSelected
                      ? 'bg-brand-cream-light border border-brand-dark/20 ring-2 ring-brand-dark/15 shadow-2xs'
                      : 'bg-brand-cream/60 border border-brand-beige/60 group-hover:bg-brand-cream group-hover:border-brand-bluegray/40'
                  } transition-all group-hover:scale-105`}>
                    {service.icon}
                  </div>

                  {/* Text */}
                  <div>
                    <p className={`text-[13px] font-bold leading-tight ${isSelected ? 'text-brand-dark' : 'text-brand-charcoal'}`}>
                      {service.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-brand-charcoal/50 font-mono uppercase">{service.description}</p>
                  </div>

                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-brand-beige p-6 text-center">
            {dbServices.length === 0 ? (
              <>
                <Layers className="h-10 w-10 text-brand-bluegray mb-3" />
                <p className="text-[14px] font-bold text-brand-charcoal">Katalog Layanan Kosong</p>
                <p className="text-[12px] text-brand-charcoal/60 mt-1.5 max-w-sm">
                  Belum ada menu layanan yang ditambahkan oleh Owner. Silakan buat kategori dan layanan baru di dashboard Owner terlebih dahulu.
                </p>
              </>
            ) : (
              <>
                <Search className="h-10 w-10 text-brand-bluegray/60 mb-3" />
                <p className="text-[14px] font-semibold text-brand-charcoal/60">Layanan tidak ditemukan</p>
                <p className="text-[12px] text-brand-charcoal/40 mt-1">Coba kata kunci lain atau pilih kategori berbeda</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
