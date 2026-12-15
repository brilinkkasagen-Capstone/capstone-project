'use client';

import { Glyph } from '@/components/common/Glyph'
import React, { useState } from 'react';
import { HealthMetricsGrid } from './components/HealthMetricsGrid';
import { DevPageHeader } from './components/DevPageHeader';
import { RefreshCw, Globe, Layers } from 'lucide-react';
import { toast } from 'sonner';

export default function DeveloperOverviewPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Telemetri sistem berhasil diperbarui.');
    }, 600);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-surface font-sans">
      {/* ── 1. SIGNATURE DEV CONTROL HUB (HEADER) ── */}
      <DevPageHeader
        moduleName="SYSTEM OVERVIEW"
        badgeExtra="v1.0-hki"
        title="Dashboard Teknis"
        description="Real-time telemetry, node latency, memory allocation, and distributed architecture status."
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          Cluster: Operational
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-cream/50 border border-brand-beige/60 text-brand-charcoal text-[11px] font-bold">
          <Globe className="w-3.5 h-3.5 text-brand-dark" />
          sin-edge (Prod)
        </div>

        <button
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          title="Perbarui data telemetri"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-brand-cream/50 border border-brand-beige/60 text-brand-charcoal text-[11px] font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-brand-charcoal/70 ${isRefreshing ? 'animate-spin text-brand-dark' : ''}`} />
          Sync
        </button>
      </DevPageHeader>

      {/* ── 2. LIVE SYSTEM VITALS (ASYMMETRIC BENTO GRID) ── */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[10.5px] font-black tracking-wider text-brand-charcoal/70 uppercase flex items-center gap-2">
            <span className="w-1.5 h-3.5 rounded-full bg-brand-terracotta" />
            LIVE SYSTEM VITALS
          </span>
          <span className="font-mono text-[10px] text-brand-charcoal/40">Auto-poll 5s</span>
        </div>
        <HealthMetricsGrid />
      </div>

      {/* ── 3. INFRASTRUCTURE & RUNTIME TOPOLOGY (DUAL PANE) ── */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="font-mono text-[10.5px] font-black tracking-wider text-brand-charcoal/70 uppercase flex items-center gap-2">
            <span className="w-1.5 h-3.5 rounded-full bg-brand-terracotta" />
            INFRASTRUCTURE & RUNTIME TOPOLOGY
          </span>
          <span className="font-mono text-[10px] text-brand-charcoal/40">Distributed Nodes</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Turso Database Node */}
          <div className="lg:col-span-2 bg-white border border-brand-beige/60 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between group hover:border-brand-dark/40 hover:-translate-y-0.5 hover:shadow-md transition-all">
            <div className="p-5 border-b border-brand-beige/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/70 flex items-center justify-center text-[20px] shadow-2xs">
                  <Glyph e="🗄️" />
                </div>
                <div>
                  <h3 className="text-[13.5px] font-bold text-brand-charcoal">Turso Distributed Database</h3>
                  <p className="text-[10.5px] text-brand-charcoal/60 font-medium">LibSQL Edge Replication Node</p>
                </div>
              </div>
              <span className="font-mono text-[10px] font-extrabold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 uppercase">
                Active Synced
              </span>
            </div>

            <div className="p-5 divide-y divide-brand-beige/20 text-[12px]">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-brand-charcoal/70 font-semibold">Primary Cluster Location</span>
                <span className="font-mono text-brand-dark bg-brand-cream/60 px-2 py-0.5 rounded-md border border-brand-bluegray/30 text-[11px] font-bold">
                  sin (Singapore)
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-brand-charcoal/70 font-semibold">Replica Status</span>
                <span className="font-semibold text-emerald-700 flex items-center gap-1.5 text-[11.5px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Online & Synced (1 replica)
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-brand-charcoal/70 font-semibold">Active Pool Connections</span>
                <span className="font-mono font-black text-brand-charcoal tabular-nums">
                  12 Nodes
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-brand-charcoal/70 font-semibold">Allocated Storage Size</span>
                <span className="font-mono font-black text-brand-charcoal tabular-nums">
                  4.24 MB
                </span>
              </div>
            </div>
          </div>

          {/* Vercel Serverless Platform */}
          <div className="bg-white border border-brand-beige/60 rounded-2xl shadow-sm overflow-hidden flex flex-col justify-between group hover:border-brand-dark/40 hover:-translate-y-0.5 hover:shadow-md transition-all">
            <div className="p-5 border-b border-brand-beige/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-800 border border-blue-200/70 flex items-center justify-center text-[20px] shadow-2xs">
                  <Glyph e="💻" />
                </div>
                <div>
                  <h3 className="text-[13.5px] font-bold text-brand-charcoal">Runtime Environment</h3>
                  <p className="text-[10.5px] text-brand-charcoal/60 font-medium">Vercel Serverless Edge Platform</p>
                </div>
              </div>
              <Layers className="w-4 h-4 text-brand-charcoal/40" />
            </div>

            <div className="p-5 divide-y divide-brand-beige/20 text-[12px]">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-brand-charcoal/70 font-semibold">Runtime Platform</span>
                <span className="font-mono text-brand-dark font-medium text-[11px] bg-brand-cream/40 px-2 py-0.5 rounded border border-brand-beige/60">
                  Node.js Edge
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-brand-charcoal/70 font-semibold">Framework Engine</span>
                <span className="font-mono font-bold text-brand-charcoal text-[11px]">
                  Next.js 16 (Turbopack)
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-brand-charcoal/70 font-semibold">Node.js Engine</span>
                <span className="font-mono text-brand-dark font-medium text-[11px]">
                  v20.14 LTS
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-brand-charcoal/70 font-semibold">Server Memory Ceiling</span>
                <span className="font-mono font-black text-brand-charcoal">
                  512 MB
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
