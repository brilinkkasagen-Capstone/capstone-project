'use client';

import React from 'react';
import { Zap } from 'lucide-react';

export interface DevPageHeaderProps {
  moduleName: string;
  title: string;
  description: string;
  badgeExtra?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

export function DevPageHeader({
  moduleName,
  title,
  description,
  badgeExtra,
  icon,
  children,
}: DevPageHeaderProps) {
  return (
    <div className="bg-white rounded-2xl border border-brand-beige/60 p-5 shadow-sm space-y-3 relative overflow-hidden">
      {/* Accent Top Border Stripe */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-dark via-brand-terracotta to-brand-dark/40" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 font-mono text-[9.5px] font-extrabold tracking-wider px-2 py-0.5 rounded bg-brand-cream/80 text-brand-dark border border-brand-beige/60 uppercase">
              {icon || <Zap className="w-3 h-3 text-brand-terracotta" />}
              DEV CONSOLE // {moduleName}
            </span>
            {badgeExtra && (
              <span className="font-mono text-[9.5px] text-brand-charcoal/50">
                {badgeExtra}
              </span>
            )}
          </div>
          <h1 className="text-xl md:text-2xl font-black text-brand-charcoal uppercase tracking-tight">
            {title}
          </h1>
          <p className="text-[11.5px] text-brand-charcoal/70 font-medium">
            {description}
          </p>
        </div>

        {/* Right Action Slot */}
        {children && (
          <div className="flex flex-wrap items-center gap-2.5">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
