'use client';

import { Glyph } from '@/components/common/Glyph'
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { useActiveShift } from '@/lib/hooks/useShift';
import { toast } from 'sonner';
import { formatTime } from '@/lib/utils/format';
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { ShiftClosingModal } from '../shift/ShiftClosingModal';

const NAV_ITEMS = [
  { href: '/dashboard', emoji: '🏠', label: 'Dashboard' },
  { href: '/pos', emoji: '📲', label: 'POS Kasir' },
  { href: '/transactions', emoji: '🗓️', label: 'Riwayat Transaksi' },
  { href: '/reports', emoji: '📊', label: 'Laporan' },
  { href: '/expenses', emoji: '💸', label: 'Pengeluaran Toko' },
  { href: '/services', emoji: '⚙️', label: 'Katalog & Biaya' },
  { href: '/accounts', emoji: '🏦', label: 'Kelola Rekening' },
  { href: '/staff', emoji: '👥', label: 'Kelola Staf' },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const { data: shift } = useActiveShift(profile?.id);
  const [collapsed, setCollapsed] = useState(false);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);

  const handleLogoutClick = () => {
    if (profile?.role === 'kasir' && shift) {
      setIsShiftModalOpen(true);
      toast.info('Harap tutup shift kasir terlebih dahulu sebelum logout.');
    } else {
      signOut();
    }
  };

  // Filter menu items based on role and adjust links dynamically
  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (profile?.role === 'kasir') {
      return item.href === '/pos' || item.href === '/transactions';
    }
    if (profile?.role === 'owner') {
      return item.href !== '/pos';
    }
    return true;
  }).map((item) => {
    // Redirect Owner & Developer to the audited reports transactions view
    if (item.href === '/transactions' && (profile?.role === 'owner' || profile?.role === 'developer')) {
      return { ...item, href: '/reports/transactions' };
    }
    return item;
  });

  // Sync initial collapse state with viewport size
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 1024) {
        setCollapsed(true);
      }
    }
  }, []);

  return (
    <aside
      className={`relative z-40 flex flex-col shrink-0 my-3 ml-3 rounded-2xl border border-brand-beige/70 bg-white shadow-sm py-4 transition-all duration-300 ease-in-out select-none h-[calc(100vh-24px)] overflow-hidden ${collapsed ? 'w-[72px] px-2.5 items-center' : 'w-64 px-3.5 items-stretch'
        }`}
    >
      {/* ── Brand Header (Floating Rail Header) ── */}
      <div className="flex justify-center items-center pb-3.5 mb-2 border-b border-brand-beige/40 w-full">
        <span className="text-[15px] font-black text-white uppercase tracking-wide px-4 py-1.5 rounded-xl bg-brand-terracotta ring-2 ring-brand-terracotta/30 ring-offset-2 shadow-md shadow-brand-terracotta/50">
          Kas Agen
        </span>
      </div>

      {/* ── Navigation Items ── */}
      <nav className="flex-1 overflow-y-auto space-y-1.5 py-1 w-full no-scrollbar">
        {!collapsed && profile?.role === 'kasir' && (
          <span className="px-3 font-mono text-[9px] font-black tracking-wider text-brand-charcoal/40 uppercase block mb-1">
            OPERASIONAL POS
          </span>
        )}

        {visibleNavItems.map(({ href, emoji, label }) => {
          const isActive = href === '/reports'
            ? pathname === '/reports'
            : pathname === href || (href !== '/pos' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={`group relative flex items-center rounded-xl transition-all duration-150 ${collapsed
                  ? 'h-10 w-10 mx-auto justify-center'
                  : 'h-10 w-full px-2.5 gap-3 justify-start'
                } ${isActive
                  ? 'bg-brand-dark text-white shadow-xs'
                  : 'text-brand-charcoal/70 hover:bg-brand-cream/60 hover:text-brand-charcoal'
                }`}
            >
              {/* Tetap menggunakan Icon Emoji Kasir Asli */}
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[16px] transition-all ${isActive ? 'bg-white/15' : 'bg-brand-cream/80 group-hover:bg-white'
                  }`}
              >
                <Glyph e={emoji} />
              </div>
              {!collapsed && (
                <span className={`text-[12.5px] font-bold truncate ${isActive ? 'text-white' : ''}`}>
                  {label}
                </span>
              )}

              {/* Active Indicator Dot (Terracotta) */}
              {isActive && (
                <span
                  className={`absolute rounded-full bg-brand-terracotta ${collapsed
                      ? '-right-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2'
                      : 'right-3 top-1/2 h-1.5 w-1.5 -translate-y-1/2'
                    }`}
                />
              )}

              {/* Tooltip for Collapsed State */}
              {collapsed && (
                <span className="pointer-events-none absolute left-[56px] z-50 whitespace-nowrap rounded-lg bg-brand-dark px-2.5 py-1.5 text-[11px] font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                  {label}
                </span>
              )}
            </Link>
          );
        })}

        {/* ── Tutup Shift Button (Khusus Kasir) ── */}
        {profile?.role === 'kasir' && (
          <div className="mt-3 pt-2 border-t border-brand-beige/40">
            {!collapsed && (
              <span className="px-3 font-mono text-[9px] font-black tracking-wider text-brand-charcoal/40 uppercase block mb-1">
                MANAJEMEN SHIFT
              </span>
            )}
            <button
              onClick={() => setIsShiftModalOpen(true)}
              title="Tutup Shift (Closing)"
              className={`group relative flex items-center transition-all duration-150 rounded-xl cursor-pointer ${collapsed
                  ? 'h-10 w-10 mx-auto justify-center bg-brand-terracotta/10 text-brand-terracotta hover:bg-brand-terracotta hover:text-white border border-brand-terracotta/25'
                  : 'h-10 w-full px-2.5 gap-3 justify-start bg-brand-terracotta/10 text-brand-terracotta hover:bg-brand-terracotta/20 border border-brand-terracotta/25 font-bold'
                }`}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-terracotta/15 text-[15px] group-hover:scale-105 transition-all">
                <Glyph e="🔒" />
              </div>
              {!collapsed && (
                <span className="text-[12.5px] font-bold text-brand-terracotta">
                  Tutup Shift
                </span>
              )}
              {collapsed && (
                <span className="pointer-events-none absolute left-[56px] z-50 whitespace-nowrap rounded-lg bg-brand-dark px-2.5 py-1.5 text-[11px] font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                  Tutup Shift (Closing)
                </span>
              )}
            </button>
          </div>
        )}
      </nav>

      {/* ── Footer: User Profile & Collapse Pin (Model Developer) ── */}
      <div className="pt-3 border-t border-brand-beige/40 space-y-2 mt-auto w-full">
        {/* User Profile Card */}
        <div
          className={`flex items-center rounded-xl bg-brand-cream/40 border border-brand-beige/50 transition-all ${collapsed ? 'justify-center p-1.5' : 'p-2 gap-2.5'
            }`}
        >
          <div
            title={profile?.full_name ?? 'User'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-dark text-[11px] font-bold text-white shadow-xs"
          >
            {profile?.full_name?.charAt(0)?.toUpperCase() ?? 'K'}
          </div>
          {!collapsed && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[8.5px] font-mono font-bold text-brand-terracotta uppercase tracking-wider leading-none">
                {profile?.role ?? 'KASIR'}
              </span>
              <p className="text-[11.5px] font-bold text-brand-charcoal truncate leading-tight mt-0.5">
                {profile?.full_name ?? 'Kasir'}
              </p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogoutClick}
              title="Keluar"
              className="p-1 rounded-lg text-brand-charcoal/50 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Ergonomic Collapse Pin Button */}
        <button
          onClick={() => {
            if (onClose) {
              onClose();
            } else {
              setCollapsed(!collapsed);
            }
          }}
          title={collapsed ? 'Buka Command Rail' : 'Sembunyikan Command Rail'}
          className={`flex h-8 items-center rounded-xl text-brand-charcoal/50 hover:bg-brand-cream/60 hover:text-brand-charcoal transition-all cursor-pointer ${collapsed ? 'w-full justify-center' : 'w-full px-2.5 gap-2 justify-center'
            }`}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4 shrink-0" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4 shrink-0" />
              <span className="text-[11px] font-bold">Kecilkan Rail</span>
            </>
          )}
        </button>
      </div>

      {/* Shift Closing Modal */}
      {isShiftModalOpen && typeof document !== 'undefined' &&
        createPortal(
          <ShiftClosingModal
            isOpen={isShiftModalOpen}
            onClose={() => setIsShiftModalOpen(false)}
          />,
          document.body
        )
      }
    </aside>
  );
}
