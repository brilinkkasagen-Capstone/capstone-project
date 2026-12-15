'use client';

import React from 'react';
import { FinancialAccount } from '../types/account-master';
import { AccountCard } from './AccountCard';

interface AccountGridProps {
  accounts: FinancialAccount[];
  searchQuery: string;
  typeFilter: string;
  onAdjust: (account: FinancialAccount) => void;
  onMutations: (account: FinancialAccount) => void;
  onEdit: (account: FinancialAccount) => void;
}

export function AccountGrid({
  accounts,
  searchQuery,
  typeFilter,
  onAdjust,
  onMutations,
  onEdit,
}: AccountGridProps) {
  // Filter accounts based on lifted state from parent
  const filteredAccounts = accounts.filter((acc) => {
    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = acc.accountName.toLowerCase().includes(q);
      const matchNo = acc.accountNumberOrTid?.toLowerCase().includes(q);
      const matchBank = acc.bankName?.toLowerCase().includes(q);
      if (!matchName && !matchNo && !matchBank) return false;
    }

    // 2. Type Filter
    if (typeFilter !== 'ALL' && acc.accountType !== typeFilter) {
      return false;
    }

    return true;
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-sans">
      {filteredAccounts.length === 0 ? (
        <div className="col-span-full py-16 text-center text-brand-charcoal-muted font-bold bg-white border border-brand-beige/60 rounded-2xl">
          Tidak ditemukan rekening/EDC yang cocok dengan pencarian Anda.
        </div>
      ) : (
        filteredAccounts.map((acc) => (
          <AccountCard
            key={acc.id}
            account={acc}
            onAdjust={onAdjust}
            onMutations={onMutations}
            onEdit={onEdit}
          />
        ))
      )}
    </div>
  );
}
