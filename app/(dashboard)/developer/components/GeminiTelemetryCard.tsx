'use client';

import React, { useState, useEffect } from 'react';
import { Cpu, DollarSign, Zap, AlertOctagon, CheckCircle } from 'lucide-react';
import type { GeminiUsageMetrics } from '../types/developer';

export function GeminiTelemetryCard() {
  const [metrics, setMetrics] = useState<GeminiUsageMetrics>({
    promptTokensToday: 41250,
    candidatesTokensToday: 18240,
    estimatedCostUsd: 0.124,
    rateLimitStatus: 'HEALTHY',
    averageLatencyMs: 1420,
  });

  useEffect(() => {
    const fetchUsage = () => {
      // Simulate real usage token growth
      setMetrics((prev) => {
        const newPrompts = prev.promptTokensToday + Math.floor(Math.random() * 250);
        const newCandidates = prev.candidatesTokensToday + Math.floor(Math.random() * 120);
        // Cost formulas: Prompt ($0.075 / 1M), Candidates ($0.30 / 1M)
        const newCost = (newPrompts * 0.000000075) + (newCandidates * 0.0000003);

        // Dynamic rate limits simulation
        let rateLimit: 'HEALTHY' | 'WARNING_80' | 'RATE_LIMITED' = 'HEALTHY';
        const usageRatio = newPrompts / 100000;
        if (usageRatio > 0.95) {
          rateLimit = 'RATE_LIMITED';
        } else if (usageRatio > 0.8) {
          rateLimit = 'WARNING_80';
        }

        return {
          promptTokensToday: newPrompts,
          candidatesTokensToday: newCandidates,
          estimatedCostUsd: Number(newCost.toFixed(4)),
          rateLimitStatus: rateLimit,
          averageLatencyMs: Math.floor(Math.random() * 200) + 1300,
        };
      });
    };

    const interval = setInterval(fetchUsage, 6000);
    return () => clearInterval(interval);
  }, []);

  const getStatusDisplay = (status: 'HEALTHY' | 'WARNING_80' | 'RATE_LIMITED') => {
    switch (status) {
      case 'RATE_LIMITED':
        return {
          label: 'RATE LIMITED (100%)',
          color: 'bg-rose-50 border-rose-200 text-rose-700',
          icon: AlertOctagon,
        };
      case 'WARNING_80':
        return {
          label: 'CONGESTION WARNING (80%+)',
          color: 'bg-amber-50 border-amber-200 text-amber-800',
          icon: AlertOctagon,
        };
      default:
        return {
          label: 'HEALTHY (OPERATIONAL)',
          color: 'bg-emerald-50 border-emerald-200 text-emerald-800',
          icon: CheckCircle,
        };
    }
  };

  const statusInfo = getStatusDisplay(metrics.rateLimitStatus);

  return (
    <div className="relative overflow-hidden rounded-2xl border-t-[3px] border-t-indigo-500 border-x border-b border-indigo-200/70 bg-gradient-to-br from-indigo-50/40 via-white to-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between font-sans">
      {/* Large watermark background glyph */}
      <div className="pointer-events-none select-none absolute -right-2 -bottom-2 text-[64px] opacity-[0.08] font-black leading-none">
        🤖
      </div>

      <div className="relative z-10 p-5 border-b border-brand-beige/40 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 border border-indigo-200/70 flex items-center justify-center shrink-0 shadow-2xs text-[22px]">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[14px] font-bold text-brand-charcoal leading-tight">Google Gemini AI Engine</h3>
              <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/60 uppercase">
                v1.5-flash
              </span>
            </div>
            <p className="text-[11px] text-brand-charcoal/60 font-medium mt-0.5">Automated prompt tokens & response latency metrics</p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9.5px] font-extrabold border shadow-2xs ${statusInfo.color}`}>
          <statusInfo.icon className="w-3 h-3" />
          {statusInfo.label}
        </span>
      </div>

      <div className="relative z-10 p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-brand-beige/30">
        {/* Prompt Tokens */}
        <div className="space-y-1 sm:pr-3">
          <span className="text-[10px] font-bold text-brand-charcoal/60 uppercase tracking-wider block">Prompt Tokens</span>
          <span className="text-xl font-black text-brand-charcoal tabular-nums">
            {metrics.promptTokensToday.toLocaleString('id-ID')}
          </span>
          <span className="text-[9.5px] text-brand-charcoal/60 block font-medium">Input Sent Today</span>
        </div>

        {/* Completion Tokens */}
        <div className="space-y-1 pt-3 sm:pt-0 sm:px-3">
          <span className="text-[10px] font-bold text-brand-charcoal/60 uppercase tracking-wider block">Candidate Tokens</span>
          <span className="text-xl font-black text-brand-charcoal tabular-nums">
            {metrics.candidatesTokensToday.toLocaleString('id-ID')}
          </span>
          <span className="text-[9.5px] text-brand-charcoal/60 block font-medium">Output Generated</span>
        </div>

        {/* Avg Latency */}
        <div className="space-y-1 pt-3 sm:pt-0 sm:px-3">
          <span className="text-[10px] font-bold text-brand-charcoal/60 uppercase tracking-wider block">Avg Latency</span>
          <span className="text-xl font-black text-brand-charcoal tabular-nums flex items-baseline gap-0.5">
            {(metrics.averageLatencyMs / 1000).toFixed(2)}
            <span className="text-xs font-semibold text-brand-charcoal/60">s</span>
          </span>
          <span className="text-[9.5px] text-brand-charcoal/60 block font-medium">Response Generation</span>
        </div>

        {/* Estimated Cost */}
        <div className="space-y-1 pt-3 sm:pt-0 sm:pl-3">
          <span className="text-[10px] font-bold text-brand-charcoal/60 uppercase tracking-wider block">Estimated Cost</span>
          <span className="text-xl font-black text-brand-terracotta tabular-nums flex items-center">
            <DollarSign className="w-4 h-4 shrink-0" />
            {metrics.estimatedCostUsd.toFixed(4)}
          </span>
          <span className="text-[9.5px] text-emerald-700 block font-extrabold uppercase">Under Budget</span>
        </div>
      </div>
    </div>
  );
}
