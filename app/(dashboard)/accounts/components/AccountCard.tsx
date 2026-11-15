'use client';

import React from 'react';
import { FinancialAccount } from '../types/account-master';
import { formatRupiah } from '@/lib/utils/format';
import { Wallet, CreditCard, Smartphone, AlertCircle, RefreshCw, FileText, Settings } from 'lucide-react';

interface AccountCardProps {
  account: FinancialAccount;
  onAdjust: (account: FinancialAccount) => void;
  onMutations: (account: FinancialAccount) => void;
  onEdit: (account: FinancialAccount) => void;
}

export function AccountCard({ account, onAdjust, onMutations, onEdit }: AccountCardProps) {
  const isBelowThreshold = account.currentBalance < account.minBalanceThreshold;

  // Resolve Icon (Menggunakan Emoji modern agar selaras dengan seluruh sistem kartu POS)
  const getIcon = () => {
    switch (account.accountType) {
      case 'CASH_DRAWER':
        return '💵';
      case 'BANK_ACCOUNT':
        return '🏦';
      case 'EDC_MERCHANT':
        return '💳';
      default:
        return '💰';
    }
  };

  // Resolve Account Type label
  const getTypeLabel = () => {
    switch (account.accountType) {
      case 'CASH_DRAWER': return 'Kas Laci';
      case 'BANK_ACCOUNT': return 'Rekening Bank';
      case 'EDC_MERCHANT': return 'Merchant EDC';
      default: return account.accountType;
    }
  };

  // Dynamic Border & Background Accent Classes
  const getCardStyle = () => {
    if (isBelowThreshold) {
      return 'border-t-[3px] border-t-rose-500 border border-rose-300 ring-1 ring-rose-500/20 bg-gradient-to-b from-rose-50/20 via-white to-white';
    }
    switch (account.accountType) {
      case 'CASH_DRAWER':
        return 'border-t-[3px] border-t-amber-500 border border-brand-beige/70 bg-gradient-to-b from-amber-50/15 via-white to-white';
      case 'BANK_ACCOUNT':
        return 'border-t-[3px] border-t-blue-500 border border-brand-beige/70 bg-gradient-to-b from-blue-50/15 via-white to-white';
      case 'EDC_MERCHANT':
        return 'border-t-[3px] border-t-teal-500 border border-brand-beige/70 bg-gradient-to-b from-teal-50/15 via-white to-white';
      default:
        return 'border-t-[3px] border-t-brand-dark border border-brand-beige/70 bg-gradient-to-b from-brand-cream/15 via-white to-white';
    }
  };

  return (
    <div className={`rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all font-sans relative ${getCardStyle()}`}>
      
      {/* Top row */}
      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-[20px] bg-white border border-brand-beige/60 shadow-2xs">
            {getIcon()}
          </div>

          <div className="flex items-center gap-1.5">
            {isBelowThreshold && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wide bg-rose-100 text-rose-700 border border-rose-300">
                <AlertCircle className="w-2.5 h-2.5" />
                <span>Limit Kritis</span>
              </span>
            )}
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black uppercase border ${
              account.isActive
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-brand-cream/40 text-brand-charcoal-muted border-brand-beige'
            }`}>
              {account.isActive ? 'AKTIF' : 'NON-AKTIF'}
            </span>
          </div>
        </div>

        <div>
          <span className="text-[9px] font-black uppercase tracking-wider text-brand-charcoal-muted">
            {getTypeLabel()} {account.bankName ? `(${account.bankName})` : ''}
          </span>
          <h3 className="font-extrabold text-[13.5px] text-brand-charcoal leading-tight mt-0.5 truncate">
            {account.accountName}
          </h3>
          <p className="text-[10px] text-brand-charcoal-muted font-mono mt-0.5 leading-none">
            {account.accountNumberOrTid || '-'}
          </p>
        </div>
      </div>

      {/* Balance & Actions */}
      <div className="pt-3.5 border-t border-brand-beige/30 space-y-3">
        <div className="flex justify-between items-end">
          <div>
            <span className="text-[9.5px] text-brand-charcoal-muted block font-semibold leading-none">Saldo Akun</span>
            <span className="text-[16px] font-black text-brand-charcoal tabular-nums mt-1 block">
              {formatRupiah(account.currentBalance)}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[8.5px] text-brand-charcoal-muted font-bold block leading-none">Min Threshold</span>
            <span className="text-[10px] font-mono font-bold text-brand-charcoal-muted tabular-nums mt-0.5 block">
              {formatRupiah(account.minBalanceThreshold)}
            </span>
          </div>
        </div>

        {/* 3 Quick Action Buttons */}
        <div className="grid grid-cols-3 gap-1.5 text-[10px] font-extrabold">
          <button
            onClick={() => onAdjust(account)}
            className="flex items-center justify-center gap-1 py-1.5 px-1 border border-brand-beige/80 hover:border-brand-dark text-brand-charcoal hover:text-brand-dark hover:bg-brand-cream/30 rounded-xl transition-all cursor-pointer active:scale-95"
          >
            <RefreshCw className="w-3 h-3 text-brand-charcoal-muted" />
            <span>Adjust</span>
          </button>
          <button
            onClick={() => onMutations(account)}
            className="flex items-center justify-center gap-1 py-1.5 px-1 border border-brand-beige/80 hover:border-brand-terracotta text-brand-charcoal hover:text-brand-terracotta hover:bg-brand-terracotta/10 rounded-xl transition-all cursor-pointer active:scale-95"
          >
            <FileText className="w-3 h-3 text-brand-charcoal-muted" />
            <span>Mutasi</span>
          </button>
          <button
            onClick={() => onEdit(account)}
            className="flex items-center justify-center gap-1 py-1.5 px-1 border border-brand-beige/80 hover:border-brand-beige text-brand-charcoal-muted hover:text-brand-charcoal hover:bg-brand-cream-light rounded-xl transition-all cursor-pointer active:scale-95"
          >
            <Settings className="w-3 h-3 text-brand-charcoal-muted" />
            <span>Edit</span>
          </button>
        </div>
      </div>
      
    </div>
  );
}
