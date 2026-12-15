'use client';

import { Glyph } from '@/components/common/Glyph'
import React from 'react';

export interface AccountItem {
  id: string;
  name: string;
  accountNumber: string;
  balance: number;
  minThreshold: number;
}

interface MandatoryAccountSelectorProps {
  accounts: AccountItem[];
  selectedAccountId: string;
  onSelectAccount: (accountId: string) => void;
}

export function MandatoryAccountSelector({
  accounts,
  selectedAccountId,
  onSelectAccount,
}: MandatoryAccountSelectorProps) {
  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between items-center px-1">
        <label className="text-xs font-bold uppercase tracking-wider text-brand-charcoal flex items-center gap-1.5">
          <span><Glyph e="💳" /></span> REKENING / EDC DIGITAL SUMBER <span className="text-brand-terracotta">* (Wajib Pilih)</span>
        </label>
        <span className="text-[11px] text-brand-charcoal/50">Geser untuk melihat semua EDC</span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 pt-1 no-scrollbar">
        {accounts.map((acc) => {
          const isSelected = acc.id === selectedAccountId;
          const isBelowThreshold = acc.balance <= acc.minThreshold;

          return (
            <div
              key={acc.id}
              onClick={() => onSelectAccount(acc.id)}
              className={`flex-shrink-0 w-64 p-3.5 rounded-2xl cursor-pointer transition-all duration-200 border-2 relative ${
                isSelected
                  ? 'border-brand-dark bg-white shadow-sm ring-2 ring-brand-dark/10 scale-[1.01]'
                  : 'border-brand-beige bg-surface hover:border-brand-bluegray hover:bg-white hover:shadow-2xs'
              }`}
            >
              {/* Checkmark indicator */}
              {isSelected && (
                <div className="absolute top-2.5 right-2.5 w-5 h-5 bg-brand-dark text-white rounded-full flex items-center justify-center text-xs font-bold shadow-xs">
                  <Glyph e="✓" />
                </div>
              )}

              <div className="space-y-1">
                <p className="text-xs font-semibold text-brand-charcoal/70 truncate pr-6">{acc.name}</p>
                <p className="text-xs font-mono text-brand-charcoal/50">{acc.accountNumber}</p>
                <p
                  className={`text-base font-black ${
                    isBelowThreshold ? 'text-rose-600' : 'text-brand-dark'
                  }`}
                >
                  Rp {acc.balance.toLocaleString('id-ID')}
                </p>
              </div>

              {isBelowThreshold && (
                <div className="mt-2.5 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1 flex items-center gap-1 text-[10px] text-rose-700 font-bold">
                  <span><Glyph e="⚠️" /></span> Saldo Kritis (&lt; Rp {acc.minThreshold.toLocaleString('id-ID')})
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
