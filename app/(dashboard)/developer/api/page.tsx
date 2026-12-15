'use client';

import { Glyph } from '@/components/common/Glyph'
import React, { useState } from 'react';
import { GeminiTelemetryCard } from '../components/GeminiTelemetryCard';
import { ApiInspectorDrawer } from '../components/ApiInspectorDrawer';
import { DevPageHeader } from '../components/DevPageHeader';
import { Search, Eye, Filter } from 'lucide-react';
import { GroupedSelect } from '@/components/ui/GroupedSelect';
import { DropdownGroup } from '@/types/ui';
import type { ApiTelemetryLog } from '../types/developer';

const INITIAL_API_LOGS: ApiTelemetryLog[] = [];


export default function ApiTelemetryPage() {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLog, setSelectedLog] = useState<ApiTelemetryLog | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const telemetryGroups: DropdownGroup[] = [
    {
      groupLabel: 'SEMUA TRAFFIC',
      options: [
        { value: 'ALL', label: 'Tampilkan Semua Traffic' }
      ]
    },
    {
      groupLabel: 'INTERNAL BACKEND',
      options: [
        { value: '/api/v1/shifts', label: 'Endpoint POS & Shift' },
        { value: '/api/v1/rebalance', label: 'Endpoint Rebalance' },
      ]
    },
    {
      groupLabel: 'AI EXTERNAL SERVICE',
      options: [
        { value: 'generateContent', label: 'Google Gemini AI' }
      ]
    }
  ];

  const filteredLogs = INITIAL_API_LOGS.filter((log) => {
    let matchesFilter = true;
    if (activeFilter !== 'ALL') {
      matchesFilter = log.endpoint.includes(activeFilter);
    }
    const matchesSearch = log.endpoint.toLowerCase().includes(searchQuery.toLowerCase()) || log.id.includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-surface font-sans">
      {/* Dev Floating Hub Header */}
      <DevPageHeader
        moduleName="API & INTEGRATION"
        title="Pemantauan API & Integrasi"
        description="Inspeksi lalu lintas API internal serta telemetry penggunaan token Google Gemini AI"
        icon={<span className="text-xs"><Glyph e="⚡" /></span>}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Endpoints: 100% Up
        </div>
      </DevPageHeader>

      {/* Gemini Usage Stats */}
      <GeminiTelemetryCard />

      {/* API Traffic logs table container */}
      <div className="bg-white rounded-2xl border border-brand-beige/60 shadow-sm overflow-hidden flex flex-col">
        {/* Filter Controls Header */}
        <div className="p-5 border-b border-brand-beige/40 flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 rounded-full bg-brand-terracotta shrink-0" />
            <div>
              <h3 className="text-[13.5px] font-black text-brand-charcoal uppercase tracking-tight leading-tight">
                API Request Audit Traffic
              </h3>
              <p className="text-[10.5px] text-brand-charcoal/60 mt-0.5 font-medium">
                Detail request payload dan response body untuk keperluan debugging
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category Segmented Control Replaced with GroupedSelect */}
            <div className="w-56">
              <GroupedSelect
                id="telemetry-filter"
                groups={telemetryGroups}
                value={activeFilter}
                onChange={setActiveFilter}
                placeholder="Pilih filter..."
              />
            </div>

            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Cari endpoint / ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-4 py-1.5 text-[11.5px] border border-brand-beige/60 rounded-xl w-48 outline-none focus:ring-1 focus:ring-brand-dark/20 focus:border-brand-dark bg-brand-cream/30 text-brand-charcoal placeholder-brand-charcoal/50"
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
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Endpoint / Resource</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3 text-center">Status</th>
                <th className="px-5 py-3 text-right">Duration</th>
                <th className="px-5 py-3 text-right">Tokens</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-beige/20">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-brand-cream/30 transition">
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 rounded-md text-[9px] font-black border ${
                      log.category === 'GEMINI_AI' 
                        ? 'bg-brand-bluegray/20 text-brand-dark border-brand-bluegray/40' 
                        : 'bg-brand-cream text-brand-charcoal border-brand-beige/60'
                    }`}>
                      {log.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-brand-dark font-medium break-all">{log.endpoint}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-1.5 py-0.5 rounded-md font-extrabold text-[9px] ${
                      log.method === 'POST' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-brand-cream/60 text-brand-charcoal border border-brand-bluegray/30'
                    }`}>
                      {log.method}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={`font-black text-[12px] ${log.statusCode >= 400 ? 'text-rose-700' : 'text-emerald-700'}`}>
                      {log.statusCode}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-brand-charcoal tabular-nums">{log.durationMs} ms</td>
                  <td className="px-5 py-3.5 text-right font-mono text-brand-charcoal tabular-nums">{log.tokenCount ?? '-'}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => {
                        setSelectedLog(log);
                        setIsDrawerOpen(true);
                      }}
                      className="px-2.5 py-1 text-[10px] bg-white hover:bg-brand-cream/60 text-brand-charcoal/70 hover:text-brand-dark rounded-lg font-bold border border-brand-beige/60 hover:border-brand-bluegray transition-all flex items-center gap-1 ml-auto"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect JSON
                    </button>
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-brand-charcoal/60 font-bold bg-white">
                    Tidak ditemukan data log lalu lintas API yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inspector Slide Over Drawer */}
      <ApiInspectorDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedLog(null);
        }}
        log={selectedLog}
      />
    </div>
  );
}
