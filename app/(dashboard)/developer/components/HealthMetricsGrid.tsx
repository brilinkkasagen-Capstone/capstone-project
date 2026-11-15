'use client';

import React, { useState, useEffect } from 'react';
import { Database, HardDrive, Clock, Activity, AlertTriangle } from 'lucide-react';
import type { SystemHealth } from '../types/developer';

export function HealthMetricsGrid() {
  const [metrics, setMetrics] = useState<SystemHealth>({
    databaseLatencyMs: 24,
    memoryUsageMb: 142,
    uptimeSeconds: 86400,
    activeShiftsCount: 2,
    isMaintenanceMode: false,
  });

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    const fetchMetrics = () => {
      // Simulate real-time metrics fluctuation
      const storedStaff = localStorage.getItem('pos-staff-users');
      let activeShifts = 1;
      try {
        const staff = JSON.parse(storedStaff || '[]');
        activeShifts = staff.filter((s: any) => s.status === 'ON_DUTY').length;
      } catch (e) {}

      // Occasionally simulate high latency spike to test alert systems
      const randomSpike = Math.random() > 0.95;
      const dbLatency = randomSpike
        ? Math.floor(Math.random() * 150) + 180
        : Math.floor(Math.random() * 20) + 15;

      setMetrics({
        databaseLatencyMs: dbLatency,
        memoryUsageMb: Math.floor(Math.random() * 15) + 135,
        uptimeSeconds: Math.floor((Date.now() - new Date('2026-08-19').getTime()) / 1000),
        activeShiftsCount: activeShifts,
        isMaintenanceMode: false,
      });
      setLastUpdated(new Date());
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  const getLatencyStatus = (ms: number) => {
    if (ms > 200) return { label: 'Tinggi', color: 'text-rose-700 border-rose-200 bg-rose-50' };
    if (ms > 100) return { label: 'Peringatan', color: 'text-amber-800 border-amber-200 bg-amber-50' };
    return { label: 'Normal', color: 'text-emerald-800 border-emerald-200 bg-emerald-50' };
  };

  const latencyStatus = getLatencyStatus(metrics.databaseLatencyMs);

  const formatUptime = (totalSeconds: number) => {
    const days = Math.floor(totalSeconds / (3600 * 24));
    const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${days}h ${hours}m ${mins}m ${secs}s`;
  };

  const memoryPercentage = Math.min(Math.round((metrics.memoryUsageMb / 512) * 100), 100);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* ── CARD 1: Turso Latency (Live Hero Indicator) ── */}
      <div
        className={`relative overflow-hidden rounded-2xl border-t-[3px] p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between ${
          metrics.databaseLatencyMs > 200
            ? 'bg-gradient-to-br from-rose-50/70 via-rose-50/20 to-white border-x border-b border-rose-200/80 border-t-rose-600'
            : metrics.databaseLatencyMs > 100
            ? 'bg-gradient-to-br from-amber-50/70 via-amber-50/20 to-white border-x border-b border-amber-200/80 border-t-amber-500'
            : 'bg-gradient-to-br from-emerald-50/70 via-emerald-50/20 to-white border-x border-b border-emerald-200/80 border-t-emerald-600'
        }`}
      >
        {/* Large watermark background glyph */}
        <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[56px] opacity-[0.08] font-black leading-none">
          ⚡
        </div>

        <div className="relative z-10 flex items-start gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs text-[22px] ${
              metrics.databaseLatencyMs > 200
                ? 'bg-rose-100 text-rose-700 border border-rose-200/70'
                : metrics.databaseLatencyMs > 100
                ? 'bg-amber-100 text-amber-700 border border-amber-200/70'
                : 'bg-emerald-100 text-emerald-700 border border-emerald-200/70'
            }`}
          >
            ⚡
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-mono font-bold text-brand-charcoal/60 uppercase tracking-wider truncate">
                DB LATENCY
              </span>
              <span className="text-[10px] text-brand-charcoal/50 font-mono">Edge: sin</span>
            </div>
            <span className="text-[12px] font-bold text-brand-charcoal leading-none block mt-0.5">
              Turso Distributed
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-brand-charcoal tabular-nums tracking-tight">
              {metrics.databaseLatencyMs}
            </span>
            <span className="text-xs font-bold text-brand-charcoal/60">ms</span>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9.5px] font-bold border ${latencyStatus.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${metrics.databaseLatencyMs > 200 ? 'bg-rose-500 animate-ping' : 'bg-emerald-500'}`} />
              {latencyStatus.label}
            </span>
            <span className="text-[10px] text-brand-charcoal/50 font-mono">Synced</span>
          </div>
        </div>
      </div>

      {/* ── CARD 2: Active Staff Shifts ── */}
      <div className="relative overflow-hidden rounded-2xl border-t-[3px] border-t-blue-500 border-x border-b border-blue-200/80 bg-gradient-to-br from-blue-50/70 via-blue-50/20 to-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between">
        {/* Large watermark background glyph */}
        <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[56px] opacity-[0.08] font-black leading-none">
          👥
        </div>

        <div className="relative z-10 flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 border border-blue-200/70 flex items-center justify-center shrink-0 shadow-2xs text-[22px]">
            👥
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-mono font-bold text-brand-charcoal/60 uppercase tracking-wider truncate">
                SHIFT MONITOR
              </span>
              <span className="text-[10px] text-brand-charcoal/50 font-mono">Realtime</span>
            </div>
            <span className="text-[12px] font-bold text-brand-charcoal leading-none block mt-0.5">
              Kasir On-Duty
            </span>
          </div>
        </div>

        <div className="relative z-10 mt-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-brand-charcoal tabular-nums tracking-tight">
              {metrics.activeShiftsCount}
            </span>
            <span className="text-xs font-bold text-brand-charcoal/60">Shift Aktif</span>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9.5px] font-bold border uppercase bg-blue-50 border-blue-200 text-blue-800">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              Sesi Terbuka
            </span>
            <span className="text-[10px] text-brand-charcoal/50 font-mono">POS Terminal</span>
          </div>
        </div>
      </div>

      {/* ── CARD 3: System Uptime & Memory Allocation Gauge (Span 2 Kolom Bento) ── */}
      <div className="sm:col-span-2 relative overflow-hidden rounded-2xl border-t-[3px] border-t-amber-500 border-x border-b border-amber-200/80 bg-gradient-to-br from-amber-50/50 via-white to-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md flex flex-col justify-between">
        {/* Large watermark background glyph */}
        <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[64px] opacity-[0.08] font-black leading-none">
          🖴
        </div>

        <div className="relative z-10 flex items-start gap-3.5 pb-3 border-b border-brand-beige/40">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 border border-amber-200/70 flex items-center justify-center shrink-0 shadow-2xs text-[22px]">
            🖴
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-mono font-bold text-brand-charcoal/60 uppercase tracking-wider block">
                RESOURCE & UPTIME
              </span>
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/70">
                <Clock className="w-3 h-3 text-amber-700" />
                <span className="text-[11px] font-mono font-extrabold text-brand-charcoal tabular-nums">
                  {formatUptime(metrics.uptimeSeconds)}
                </span>
              </div>
            </div>
            <span className="text-[12px] font-bold text-brand-charcoal leading-none block mt-0.5">
              Node Runtime Status
            </span>
          </div>
        </div>

        {/* Memory Resource Gauge */}
        <div className="relative z-10 mt-3.5 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-brand-charcoal/70 font-semibold flex items-center gap-1.5">
              Heap Memory Utilization
            </span>
            <span className="font-mono text-brand-charcoal font-bold tabular-nums">
              {metrics.memoryUsageMb} MB <span className="text-brand-charcoal/40 font-normal">/ 512 MB ({memoryPercentage}%)</span>
            </span>
          </div>

          {/* Progress Bar Gauge */}
          <div className="h-2.5 w-full bg-brand-cream/80 rounded-full overflow-hidden border border-brand-beige/50 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                memoryPercentage > 80 ? 'bg-rose-500' : memoryPercentage > 60 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${memoryPercentage}%` }}
            />
          </div>

          <div className="flex items-center justify-between pt-1 text-[10px] text-brand-charcoal/50 font-mono">
            <span>Quota Tier: Serverless Edge (512MB)</span>
            <span>Sync: {lastUpdated.toLocaleTimeString('id-ID')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
