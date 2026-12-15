'use client';

import { useState, useRef, useEffect } from 'react';
import { RefreshCw, Bell, HelpCircle, ChevronDown, Wallet, Check, Menu } from 'lucide-react';
import { useAuth } from '@/lib/hooks/useAuth';
import { formatRupiah } from '@/lib/utils/format';
import { getStoreAccounts } from '@/lib/actions/shift.actions';
import { UserDropdown } from './UserDropdown';
import { FastRebalanceButton } from '../pos/FastRebalanceButton';
import { useOnlineStatus } from '@/lib/hooks/useOnlineStatus';
import { syncPendingTransactions } from '@/lib/offline/sync';
import { useQueryClient } from '@tanstack/react-query';

export interface AccountOption {
  id: string;
  name: string;
  accountNumber: string;
  balance: number;
  type: 'bank' | 'cash';
}

const DEFAULT_ACCOUNTS: AccountOption[] = [
  {
    id: 'fallback-cash',
    name: 'Kas Laci Fisik',
    accountNumber: 'CASH-LACI',
    balance: 5000000,
    type: 'cash',
  },
  {
    id: 'fallback-edc',
    name: 'EDC Mobile BRILink',
    accountNumber: 'EDC-BRI',
    balance: 10000000,
    type: 'bank',
  }
];


interface HeaderProps {
  selectedAccountId?: string;
  onAccountChange?: (id: string) => void;
  onMenuClick?: () => void;
  onRebalanceClick?: () => void;
  accounts?: AccountOption[];
}

export function Header({ selectedAccountId = '1', onAccountChange, onMenuClick, onRebalanceClick, accounts: propAccounts }: HeaderProps) {
  const { profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const isOnline = useOnlineStatus();
  const queryClient = useQueryClient();
  const [accounts, setAccounts] = useState<AccountOption[]>(DEFAULT_ACCOUNTS);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync propAccounts if provided
  useEffect(() => {
    if (propAccounts && propAccounts.length > 0) {
      setAccounts(propAccounts);
    }
  }, [propAccounts]);

  useEffect(() => {
    const loadAccounts = async () => {
      if (propAccounts && propAccounts.length > 0) return; // Skip loading if propAccounts is provided

      // 1. Try to load from Supabase database if authenticated
      if (profile?.id) {
        try {
          const res = await getStoreAccounts();
          if (res.success && res.data && res.data.length > 0) {
            const mapped: AccountOption[] = res.data.map((acc) => ({
              id: acc.id,
              name: acc.name,
              accountNumber: acc.account_number || '',
              balance: Number(acc.balance) || 0,
              type: acc.type === 'CASH_DRAWER' ? 'cash' : 'bank',
            }));
            setAccounts(mapped);
            return;
          }
        } catch (err) {
          console.error('Error fetching accounts from Supabase in Header:', err);
        }
      }

      // 2. Default fallback if empty
      setAccounts(DEFAULT_ACCOUNTS);
    };

    loadAccounts();
    window.addEventListener('accounts-updated', loadAccounts);
    window.addEventListener('storage', loadAccounts);
    return () => {
      window.removeEventListener('accounts-updated', loadAccounts);
      window.removeEventListener('storage', loadAccounts);
    };
  }, [profile]);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) ?? accounts[0];

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncPendingTransactions();
      await queryClient.invalidateQueries();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <header className="shrink-0 my-3 mx-3 lg:mx-4 rounded-2xl border border-brand-beige/70 bg-white shadow-sm px-4 sm:px-5 py-3 relative overflow-hidden z-30 transition-all">
      {/* Accent Top Border Stripe (Gradient seperti Header Developer) */}

      <div className="flex items-center justify-between gap-3">
        {/* ── Zona Kiri: Brand Identity & Badge Subtitle ── */}
        <div className="flex items-center gap-3 shrink-0">
          {onMenuClick && (
            <button
              onClick={onMenuClick}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-brand-charcoal/70 hover:bg-brand-beige/40 hover:text-brand-charcoal lg:hidden transition-colors"
              title="Menu Utama"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
          <div className="flex flex-col">
            <div className="flex items-center gap-2">

              {profile?.role === 'kasir' && (
                <span className="hidden xl:inline-flex items-center gap-1 font-mono text-[9px] font-bold px-2 py-0.5 rounded bg-brand-cream/80 text-brand-dark border border-brand-beige/60 uppercase">
                  TERMINAL KASIR // ACTIVE
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Zona Tengah: Pill Account Selector (EDC & Saldo Live) ── */}
        <div className="flex flex-1 justify-center px-1 sm:px-3 max-w-md mx-auto">
          <div className="relative w-full max-w-[320px]" ref={dropdownRef}>
            <button
              onClick={() => setOpen(!open)}
              className={`w-full flex items-center justify-between gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-all shadow-2xs cursor-pointer ${
                open
                  ? 'border-brand-dark bg-white ring-2 ring-brand-dark/10'
                  : 'border-brand-beige/80 bg-brand-cream/30 hover:bg-white hover:border-brand-bluegray'
              }`}
              title="Klik untuk memilih Rekening / EDC Aktif"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded-full bg-brand-dark/10 text-brand-dark flex items-center justify-center shrink-0">
                  <Wallet className="h-3.5 w-3.5" />
                </div>
                <span className="truncate font-semibold text-brand-charcoal text-[12px]">
                  {selectedAccount ? selectedAccount.name.split(' ').slice(0, 2).join(' ') : 'Pilih Rekening'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-mono font-black text-brand-dark text-[12.5px] tabular-nums">
                  {formatRupiah(selectedAccount?.balance ?? 0)}
                </span>
                <ChevronDown className={`h-3.5 w-3.5 text-brand-charcoal/50 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
              </div>
            </button>

            {/* Dropdown Selector Popover */}
            {open && (
              <div className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+8px)] z-50 w-[330px] rounded-2xl border border-brand-beige/80 bg-surface p-2 shadow-pop animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 flex justify-between items-center border-b border-brand-beige/60 mb-1">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-brand-charcoal/60">
                    Rekening / EDC Digital Sumber
                  </span>
                  <span className="text-[10px] text-brand-charcoal/40 font-medium">
                    {accounts.length} Akun
                  </span>
                </div>
                <div className="space-y-1 max-h-64 overflow-y-auto pr-0.5">
                  {accounts.map((acc) => {
                    const isSelected = acc.id === selectedAccountId;
                    return (
                      <button
                        key={acc.id}
                        onClick={() => {
                          onAccountChange?.(acc.id);
                          setOpen(false);
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-all ${
                          isSelected 
                            ? 'bg-brand-cream border border-brand-beige shadow-2xs' 
                            : 'hover:bg-brand-cream/50'
                        }`}
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          acc.type === 'cash' ? 'bg-brand-beige text-brand-dark' : 'bg-brand-dark/10 text-brand-dark'
                        }`}>
                          <Wallet className="h-4 w-4" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <p className="truncate text-[12.5px] font-bold text-brand-charcoal leading-snug">{acc.name}</p>
                          <p className="text-[10.5px] text-brand-charcoal/50 font-mono">{acc.accountNumber}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[12.5px] font-black text-brand-dark font-mono tabular-nums">{formatRupiah(acc.balance)}</p>
                          {isSelected && <Check className="ml-auto h-3.5 w-3.5 text-brand-terracotta mt-0.5" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Zona Kanan: Actions & Profile Capsule ── */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {onRebalanceClick && (
            <FastRebalanceButton onClick={onRebalanceClick} />
          )}

          {/* Sync Button */}
          <button
            onClick={handleSync}
            className="flex items-center gap-1.5 rounded-xl bg-brand-cream/60 hover:bg-brand-cream border border-brand-beige/70 px-3 py-1.5 text-[11px] font-bold text-brand-charcoal transition-all shadow-2xs active:scale-95 cursor-pointer"
            title="Muat ulang data dan kirim transaksi yang menunggu"
          >
            <RefreshCw className={`h-3 w-3 ${isOnline ? 'text-brand-dark' : 'text-danger'} ${syncing ? 'animate-spin' : ''}`} />
            <span className="hidden lg:inline">{syncing ? 'Menyinkronkan...' : isOnline ? 'Online' : 'Offline'}</span>
          </button>

          {/* User Dropdown Capsule with Live Shift Status */}
          <UserDropdown userProfile={profile} />
        </div>
      </div>
    </header>
  );
}

export { DEFAULT_ACCOUNTS };
