'use client';

import { Glyph } from '@/components/common/Glyph'
import React, { useState } from 'react';
import { ErrorStackTraceModal } from '../components/ErrorStackTraceModal';
import { DevPageHeader } from '../components/DevPageHeader';
import { Search, ShieldAlert, AlertTriangle, Info, Terminal, Eye } from 'lucide-react';
import type { SystemErrorLog } from '../types/developer';

const INITIAL_ERROR_LOGS: SystemErrorLog[] = [];


export default function ErrorLogsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'>('ALL');
  const [selectedError, setSelectedError] = useState<SystemErrorLog | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredErrors = INITIAL_ERROR_LOGS.filter((err) => {
    const matchesSeverity = severityFilter === 'ALL' ? true : err.severity === severityFilter;
    const matchesSearch = 
      err.id.includes(searchQuery) ||
      err.errorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      err.errorMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (err.cashierId && err.cashierId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (err.shiftId && err.shiftId.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesSeverity && matchesSearch;
  });

  const getSeverityBadge = (severity: 'CRITICAL' | 'WARNING' | 'INFO') => {
    switch (severity) {
      case 'CRITICAL':
        return {
          label: 'CRITICAL',
          classes: 'bg-rose-50 border-rose-200 text-rose-700 font-extrabold',
          icon: ShieldAlert,
        };
      case 'WARNING':
        return {
          label: 'WARNING',
          classes: 'bg-amber-50 border-amber-200 text-amber-800 font-extrabold',
          icon: AlertTriangle,
        };
      default:
        return {
          label: 'INFO',
          classes: 'bg-brand-bluegray/20 border-brand-bluegray/40 text-brand-dark font-bold',
          icon: Info,
        };
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-surface font-sans">
      {/* Dev Floating Hub Header */}
      <DevPageHeader
        moduleName="LOGS & AUDIT TRAIL"
        title="Log Sistem & Error"
        description="Pelacakan error, stack trace, dan audit trail teknis berdasarkan tingkat keparahan"
        icon={<span className="text-xs"><Glyph e="📜" /></span>}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Logger: Operational
        </div>
      </DevPageHeader>

      {/* Main logs table container */}
      <div className="bg-white rounded-2xl border border-brand-beige/60 shadow-sm overflow-hidden flex flex-col">
        {/* Filter Controls Header */}
        <div className="p-5 border-b border-brand-beige/40 flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 rounded-full bg-brand-terracotta shrink-0" />
            <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center text-rose-700 shrink-0 border border-rose-200/60 shadow-2xs">
              <Terminal className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-[13.5px] font-black text-brand-charcoal uppercase tracking-tight leading-tight">
                Daftar Audit Trail & Log Sistem
              </h3>
              <p className="text-[10.5px] text-brand-charcoal/60 mt-0.5 font-medium">
                Crash Exception Registry & pelacakan stack trace berdasarkan ID Kasir / Shift
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Severity filter pills */}
            <div className="flex bg-brand-cream/60 p-1 rounded-xl border border-brand-beige/60">
              {(['ALL', 'CRITICAL', 'WARNING', 'INFO'] as const).map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-3 py-1.5 text-[11px] font-black rounded-lg transition-all ${
                    severityFilter === sev
                      ? 'bg-white shadow-sm text-brand-terracotta border border-brand-beige/60'
                      : 'text-brand-charcoal/60 hover:text-brand-charcoal'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            {/* Context Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Cari Kasir / Shift / ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-4 py-1.5 text-[11.5px] border border-brand-beige/60 rounded-xl w-56 outline-none focus:ring-1 focus:ring-brand-dark/20 focus:border-brand-dark bg-brand-cream/30 text-brand-charcoal placeholder-brand-charcoal/50"
              />
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-brand-charcoal/50 w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="bg-brand-cream/50 border-b border-brand-beige/40 text-brand-charcoal/70 font-black uppercase tracking-wider">
                <th className="px-5 py-3">Severity</th>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-5 py-3">Exception</th>
                <th className="px-5 py-3">Message Summary</th>
                <th className="px-5 py-3 text-center">Cashier Context</th>
                <th className="px-5 py-3 text-center">Shift Context</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-beige/20">
              {filteredErrors.map((err) => {
                const badge = getSeverityBadge(err.severity);
                return (
                  <tr key={err.id} className="hover:bg-brand-cream/30 transition">
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] border uppercase ${badge.classes}`}>
                        <badge.icon className="w-2.5 h-2.5 shrink-0" />
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-brand-charcoal/60 tabular-nums">
                      {new Date(err.timestamp).toLocaleTimeString('id-ID')}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-rose-700 font-bold">{err.errorName}</td>
                    <td className="px-5 py-3.5 font-medium text-brand-charcoal truncate max-w-xs">{err.errorMessage}</td>
                    <td className="px-5 py-3.5 text-center font-mono text-brand-charcoal/60">{err.cashierId ?? '-'}</td>
                    <td className="px-5 py-3.5 text-center font-mono text-brand-charcoal/60">{err.shiftId ?? '-'}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => {
                          setSelectedError(err);
                          setIsModalOpen(true);
                        }}
                        className="px-2.5 py-1 text-[10px] bg-white hover:bg-rose-50 text-brand-charcoal/70 hover:text-rose-700 rounded-lg font-bold border border-brand-beige/60 hover:border-rose-200 transition-all flex items-center gap-1 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect Trace
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredErrors.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-brand-charcoal/60 font-bold bg-white">
                    Tidak ditemukan data exception error log yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stack Trace Modal popup */}
      <ErrorStackTraceModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedError(null);
        }}
        errorLog={selectedError}
      />
    </div>
  );
}
