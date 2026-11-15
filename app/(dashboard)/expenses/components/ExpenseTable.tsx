'use client';

import React, { useState } from 'react';
import { Edit3, Trash2, Image as ImageIcon, Calendar, Filter, X, ArrowUpDown, Plus } from 'lucide-react';
import { ExpenseItem, ExpenseCategory, CustomExpenseCategory } from '@/types/financial';
import { formatRupiah } from '@/lib/utils/format';
import { CustomSelect } from '@/components/ui/CustomSelect';

interface ExpenseTableProps {
  expenses: ExpenseItem[];
  onEdit: (expense: ExpenseItem) => void;
  onDelete: (id: string) => void;
  categories: CustomExpenseCategory[];
  onAddExpense?: () => void;
  onManageCategories?: () => void;
}

const COLOR_MAP: Record<string, string> = {
  indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700',
  cyan: 'bg-cyan-50 border-cyan-200 text-cyan-700',
  amber: 'bg-amber-50 border-amber-200 text-amber-700',
  purple: 'bg-purple-50 border-purple-200 text-purple-700',
  slate: 'bg-slate-50 border-slate-200 text-slate-700',
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  rose: 'bg-rose-50 border-rose-200 text-rose-700',
};

export function ExpenseTable({
  expenses,
  onEdit,
  onDelete,
  categories,
  onAddExpense,
  onManageCategories,
}: ExpenseTableProps) {
  // Filter States
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Lightbox Modal State
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Filter & Sort Logic
  const filteredExpenses = expenses
    .filter((item) => {
      // Category filter
      if (filterCategory !== 'ALL' && item.category !== filterCategory) {
        return false;
      }
      
      // Date filter
      const itemDate = item.createdAt.split('T')[0];
      if (startDate && itemDate < startDate) {
        return false;
      }
      if (endDate && itemDate > endDate) {
        return false;
      }
      
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'date') {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortBy === 'amount') {
        comparison = a.amount - b.amount;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const toggleSort = (type: 'date' | 'amount') => {
    if (sortBy === type) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(type);
      setSortOrder('desc');
    }
  };

  return (
    <>
      {/* ── Master Unified Container: Header Brand Dark + Filter Bar + Tabel ── */}
      <div className="bg-white rounded-2xl md:rounded-3xl border border-brand-beige/70 shadow-sm overflow-hidden flex flex-col font-sans">
        {/* Master Header — Block Brand Dark (Gaya Audit Trail & Dashboard) */}
        <div className="bg-brand-dark text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-dark-hover">
          <div>
            <span className="text-[10px] font-black text-brand-bluegray uppercase tracking-widest block">Catatan Operasional Toko</span>
            <h3 className="font-extrabold text-[14px] uppercase tracking-wider mt-0.5 text-white">
              Daftar Pengeluaran & Biaya OPEX
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-white/90 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
              {filteredExpenses.length} Catatan Terfilter
            </span>
            {onManageCategories && (
              <button
                type="button"
                onClick={onManageCategories}
                className="flex items-center gap-1.5 py-1.5 px-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-[11px] sm:text-[12px] font-bold rounded-xl transition-all active:scale-95 cursor-pointer"
                title="Kelola kategori pengeluaran"
              >
                <Edit3 className="w-3.5 h-3.5 text-white/80" />
                <span>Kategori</span>
              </button>
            )}
            {onAddExpense && (
              <button
                type="button"
                onClick={onAddExpense}
                className="flex items-center gap-1.5 py-1.5 px-3.5 bg-brand-terracotta hover:bg-brand-terracotta-hover text-white text-[11px] sm:text-[12px] font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Catat pengeluaran operasional baru"
              >
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Tambah Pengeluaran</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters Bar (Tergabung langsung di bawah master header) */}
        <div className="p-4 bg-brand-cream/20 border-b border-brand-beige/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Filter */}
            <CustomSelect
              label="Filter Kategori"
              value={filterCategory}
              onChange={(v) => setFilterCategory(v)}
              options={[
                { value: 'ALL', label: 'Semua Kategori' },
                ...categories.map((cat) => ({ value: cat.code, label: cat.name })),
              ]}
            />

            {/* Date Picker Start */}
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-brand-charcoal-muted">
              <Calendar className="w-3.5 h-3.5 text-brand-charcoal-muted" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2 py-1 bg-[#FAF8F5] border border-brand-beige/60 rounded-lg outline-none font-bold focus:bg-white text-[11px] text-brand-charcoal focus:border-brand-dark"
              />
              <span className="text-brand-charcoal-muted px-0.5">s/d</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2 py-1 bg-[#FAF8F5] border border-brand-beige/60 rounded-lg outline-none font-bold focus:bg-white text-[11px] text-brand-charcoal focus:border-brand-dark"
              />
            </div>
          </div>

          {/* Clear Filters Button */}
          {(filterCategory !== 'ALL' || startDate || endDate) && (
            <button
              onClick={() => {
                setFilterCategory('ALL');
                setStartDate('');
                setEndDate('');
              }}
              className="flex items-center gap-1 text-[11px] font-bold text-brand-terracotta hover:text-brand-terracotta-hover cursor-pointer self-end md:self-auto"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>

        {/* Table Container (Tergabung di bawah filter bar) */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-cream/35 border-b border-brand-beige/70 text-[10px] font-extrabold uppercase tracking-wider text-brand-charcoal-muted">
                <th className="px-5 py-3.5 border-r border-brand-beige/40 cursor-pointer select-none hover:text-brand-charcoal transition-colors" onClick={() => toggleSort('date')}>
                  <div className="flex items-center gap-1">
                    <span>Tanggal</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="px-5 py-3.5 border-r border-brand-beige/40">Kategori</th>
                <th className="px-5 py-3.5 border-r border-brand-beige/40">Catatan</th>
                <th className="px-5 py-3.5 text-right border-r border-brand-beige/40 cursor-pointer select-none hover:text-brand-charcoal transition-colors" onClick={() => toggleSort('amount')}>
                  <div className="flex items-center gap-1 justify-end">
                    <span>Nominal</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="px-5 py-3.5 text-center border-r border-brand-beige/40">Nota</th>
                <th className="px-5 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-cream-light/60 text-[12px] font-medium text-brand-charcoal-muted">
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((item) => {
                  const catInfo = categories.find(c => c.code === item.category);
                  const badgeClass = catInfo ? (COLOR_MAP[catInfo.badgeColor] || COLOR_MAP.slate) : COLOR_MAP.slate;
                  const label = catInfo ? catInfo.name : item.category;
                  return (
                    <tr key={item.id} className="hover:bg-brand-cream-light/30 transition-colors">
                      {/* Tanggal */}
                      <td className="px-5 py-3.5 font-bold text-brand-charcoal">
                        {formatDate(item.createdAt)}
                      </td>
                      
                      {/* Kategori Badge */}
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-extrabold uppercase border ${badgeClass}`}>
                          {label}
                        </span>
                      </td>

                      {/* Catatan */}
                      <td className="px-5 py-3.5 max-w-xs md:max-w-md truncate">
                        <div className="font-bold text-brand-charcoal">{item.description}</div>
                      </td>

                      {/* Nominal */}
                      <td className="px-5 py-3.5 text-right font-extrabold text-brand-charcoal">
                        {formatRupiah(item.amount)}
                      </td>

                      {/* Thumbnail Nota */}
                      <td className="px-5 py-3.5 text-center">
                        {item.receiptUrl ? (
                          <button
                            onClick={() => setLightboxImage(item.receiptUrl || null)}
                            className="inline-flex w-8 h-8 rounded-lg border border-brand-beige/60 overflow-hidden hover:border-brand-dark active:scale-95 cursor-pointer shadow-xs transition-all bg-[#FAF8F5] items-center justify-center"
                          >
                            <img
                              src={item.receiptUrl}
                              alt="Nota"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ) : (
                          <span className="text-[10px] text-brand-charcoal-muted/40">-</span>
                        )}
                      </td>

                      {/* Aksi (Edit/Hapus) */}
                      <td className="px-5 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => onEdit(item)}
                            title="Edit"
                            className="p-1.5 rounded-lg border border-brand-beige/60 bg-white text-brand-charcoal-muted hover:text-brand-dark hover:border-brand-dark hover:bg-brand-cream-light active:scale-90 transition-all cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDelete(item.id)}
                            title="Hapus"
                            className="p-1.5 rounded-lg border border-brand-beige/60 bg-white text-brand-charcoal-muted hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/40 active:scale-90 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-brand-charcoal-muted">
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      <Filter className="w-7 h-7 text-brand-charcoal-muted/50" />
                      <span className="font-bold">Tidak ada data pengeluaran ditemukan</span>
                      <span className="text-[10px]">Coba sesuaikan filter kategori atau rentang tanggal Anda</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Lightbox Image Modal ── */}
      {lightboxImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-charcoal/80 backdrop-blur-xs">
          <div className="fixed inset-0" onClick={() => setLightboxImage(null)} />
          <div className="relative max-w-3xl max-h-[85vh] bg-white rounded-2xl overflow-hidden p-2 border border-brand-beige/60 shadow-2xl flex flex-col z-10">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute right-4 top-4 p-1.5 bg-brand-dark/50 hover:bg-brand-dark text-white rounded-full hover:scale-105 active:scale-90 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={lightboxImage}
              alt="Bukti Nota Fisik"
              className="max-w-full max-h-[80vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </>
  );
}
