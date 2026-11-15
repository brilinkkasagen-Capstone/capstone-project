'use client';

import React from 'react';
import { ArrowRightLeft } from 'lucide-react';

interface FastRebalanceButtonProps {
  onClick: () => void;
}

export function FastRebalanceButton({ onClick }: FastRebalanceButtonProps) {
  return (
    <button
      onClick={onClick}
      title="Pindah Saldo Internal"
      className="flex items-center gap-1.5 rounded-xl bg-brand-cream/60 hover:bg-brand-cream border border-brand-beige px-2.5 sm:px-3 py-1.5 text-[12px] font-bold text-brand-charcoal transition-colors active:scale-95 cursor-pointer shadow-2xs"
    >
      <ArrowRightLeft className="h-3.5 w-3.5 text-brand-dark shrink-0" />
      <span className="hidden sm:inline">Pindah Saldo</span>
      <span className="inline sm:hidden">Pindah</span>
    </button>
  );
}
