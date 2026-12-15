'use client';

import { Glyph } from '@/components/common/Glyph'
import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, ChevronDown, Download, Share2, Search } from 'lucide-react';

interface DateRange {
  startDate: string;
  endDate: string;
}

interface ReportHeaderFiltersProps {
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  comparePeriod: boolean;
  onComparePeriodChange: (compare: boolean) => void;
  onExportPDF: () => void;
  onShareWA: () => void;
}

export function ReportHeaderFilters({
  dateRange,
  onDateRangeChange,
  comparePeriod,
  onComparePeriodChange,
  onExportPDF,
  onShareWA,
}: ReportHeaderFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activePreset, setActivePreset] = useState<'THIS_MONTH' | 'LAST_MONTH' | 'THIS_QUARTER' | 'CUSTOM'>('THIS_MONTH');

  const getPresetDates = (preset: 'THIS_MONTH' | 'LAST_MONTH' | 'THIS_QUARTER') => {
    const now = new Date();
    let start = new Date();
    let end = new Date();

    if (preset === 'THIS_MONTH') {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    } else if (preset === 'LAST_MONTH') {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
    } else if (preset === 'THIS_QUARTER') {
      const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
      start = new Date(now.getFullYear(), quarterStartMonth, 1);
      end = new Date(now.getFullYear(), quarterStartMonth + 3, 0, 23, 59, 59, 999);
    }

    return {
      startDate: start.toISOString(),
      endDate: end.toISOString(),
    };
  };

  const handlePresetSelect = (preset: 'THIS_MONTH' | 'LAST_MONTH' | 'THIS_QUARTER') => {
    setActivePreset(preset);
    const range = getPresetDates(preset);
    onDateRangeChange(range);
    setIsOpen(false);
  };

  const formatDateLabel = (isoStr: string) => {
    const d = new Date(isoStr);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getPresetLabel = () => {
    if (activePreset === 'THIS_MONTH') return 'Bulan Ini';
    if (activePreset === 'LAST_MONTH') return 'Bulan Lalu';
    if (activePreset === 'THIS_QUARTER') return 'Kuartal Ini';
    return 'Custom';
  };

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4.5 rounded-2xl border border-brand-beige/60 shadow-xs">
      {/* Title & Date Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-brand-cream-light border border-brand-beige/60 text-brand-charcoal rounded-xl text-[12px] font-bold transition-all"
          >
            <Calendar className="w-4 h-4 text-brand-charcoal-muted" />
            <span>{getPresetLabel()} ({formatDateLabel(dateRange.startDate)} - {formatDateLabel(dateRange.endDate)})</span>
            <ChevronDown className="w-3.5 h-3.5 text-brand-charcoal-muted" />
          </button>

          {isOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
              <div className="absolute left-0 mt-2 w-56 bg-white border border-brand-beige/60 rounded-xl shadow-lg py-1.5 z-20 overflow-hidden text-[12px]">
                <button
                  onClick={() => handlePresetSelect('THIS_MONTH')}
                  className={`w-full text-left px-4 py-2 hover:bg-brand-cream-light font-semibold ${
                    activePreset === 'THIS_MONTH' ? 'text-brand-dark bg-brand-cream/30 font-bold' : 'text-brand-charcoal'
                  }`}
                >
                  Bulan Ini
                </button>
                <button
                  onClick={() => handlePresetSelect('LAST_MONTH')}
                  className={`w-full text-left px-4 py-2 hover:bg-brand-cream-light font-semibold ${
                    activePreset === 'LAST_MONTH' ? 'text-brand-dark bg-brand-cream/30 font-bold' : 'text-brand-charcoal'
                  }`}
                >
                  Bulan Lalu
                </button>
                <button
                  onClick={() => handlePresetSelect('THIS_QUARTER')}
                  className={`w-full text-left px-4 py-2 hover:bg-brand-cream-light font-semibold ${
                    activePreset === 'THIS_QUARTER' ? 'text-brand-dark bg-brand-cream/30 font-bold' : 'text-brand-charcoal'
                  }`}
                >
                  Kuartal Ini
                </button>
                <div className="border-t border-brand-beige/40 my-1"></div>
                <div className="px-4 py-2 text-brand-charcoal-muted font-bold text-[10px] uppercase tracking-wider">
                  Custom Tanggal
                </div>
                <div className="px-4 py-2 space-y-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-brand-charcoal-muted font-bold">Mulai:</span>
                    <input
                      type="date"
                      value={dateRange.startDate.split('T')[0]}
                      onChange={(e) => {
                        setActivePreset('CUSTOM');
                        const start = new Date(e.target.value);
                        onDateRangeChange({
                          ...dateRange,
                          startDate: start.toISOString(),
                        });
                      }}
                      className="w-full px-2.5 py-1.5 bg-surface border border-brand-beige/60 rounded-lg outline-none font-semibold text-brand-charcoal focus:border-brand-dark"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] text-brand-charcoal-muted font-bold">Selesai:</span>
                    <input
                      type="date"
                      value={dateRange.endDate.split('T')[0]}
                      onChange={(e) => {
                        setActivePreset('CUSTOM');
                        const end = new Date(e.target.value);
                        end.setHours(23, 59, 59, 999);
                        onDateRangeChange({
                          ...dateRange,
                          endDate: end.toISOString(),
                        });
                      }}
                      className="w-full px-2.5 py-1.5 bg-surface border border-brand-beige/60 rounded-lg outline-none font-semibold text-brand-charcoal focus:border-brand-dark"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Compare Period Toggle */}
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <div className="relative">
            <input
              type="checkbox"
              checked={comparePeriod}
              onChange={(e) => onComparePeriodChange(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-brand-cream peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-brand-beige after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-dark"></div>
          </div>
          <span className="text-[12px] font-bold text-brand-charcoal"><Glyph e="⚖️" className="mr-1" /> Bandingkan Periode Lalu</span>
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/reports/transactions"
          className="inline-flex items-center gap-1.5 py-2 px-3.5 bg-brand-cream/60 hover:bg-brand-cream border border-brand-beige text-brand-dark text-[12px] font-bold rounded-xl transition-all active:scale-95 cursor-pointer shadow-2xs"
          title="Buka rincian data audit transaksi individual"
        >
          <Search className="w-3.5 h-3.5 text-brand-terracotta" />
          <span>Audit Transaksi</span>
        </Link>
        <button
          onClick={onExportPDF}
          className="inline-flex items-center gap-1.5 py-2 px-3.5 bg-brand-dark hover:bg-brand-dark-hover text-white text-[12px] font-bold rounded-xl transition-all active:scale-95 cursor-pointer shadow-xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Ekspor PDF</span>
        </button>
        <button
          onClick={onShareWA}
          className="inline-flex items-center gap-1.5 py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold rounded-xl transition-all active:scale-95 cursor-pointer shadow-xs"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Kirim ke WA</span>
        </button>
      </div>
    </div>
  );
}
