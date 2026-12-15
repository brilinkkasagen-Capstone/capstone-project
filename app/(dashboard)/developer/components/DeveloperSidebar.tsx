'use client';

import { Glyph } from '@/components/common/Glyph'
import React, { useState, useEffect } from 'react';
import { BrlBadge } from '@/components/layout/BrlBadge';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    groupTitle: 'TELEMETRY & AUDIT',
    items: [
      { href: '/developer', emoji: '🎛️', label: 'Dashboard Teknis' },
      { href: '/developer/api', emoji: '⚡', label: 'Pemantauan API' },
      { href: '/developer/logs', emoji: '📜', label: 'Log Sistem & Error' },
    ],
  },
  {
    groupTitle: 'OPERATIONS',
    items: [
      { href: '/developer/data', emoji: '🗄️', label: 'Manajemen Data' },
      { href: '/developer/users', emoji: '🏪', label: 'Sesi & Kelola Outlet' },
      { href: '/developer/settings', emoji: '🎚️', label: 'Pengaturan Fitur' },
    ],
  },
];

export function DeveloperSidebar() {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <>
      {/* ── MOBILE TOP BAR (< md) ── */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-brand-beige/60 shadow-xs z-30 shrink-0">
        <div className="flex items-center gap-2.5">
          <BrlBadge className="h-7 w-auto shrink-0" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-black text-brand-charcoal uppercase tracking-tight">
                Dev Console
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>
            <span className="font-mono text-[9px] text-brand-charcoal/50 block leading-none">
              Command Rail
            </span>
          </div>
        </div>

        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-xl text-brand-charcoal/70 hover:bg-brand-cream/60 transition-colors"
          title="Buka Navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* ── MOBILE BACKDROP & DRAWER (< md) ── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex font-sans">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-brand-charcoal/50 transition-opacity"
            onClick={() => setMobileOpen(false)}
          />

          {/* Drawer Body */}
          <aside className="relative z-10 my-3 ml-3 w-72 rounded-2xl bg-white border border-brand-beige/70 shadow-pop flex flex-col py-4 px-3 overflow-hidden animate-slide-in">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-3.5 mb-2 border-b border-brand-beige/40">
              <div className="flex items-center gap-2.5">
                <BrlBadge className="h-7 w-auto shrink-0" />
                <div>
                  <span className="text-[12px] font-black text-brand-charcoal uppercase tracking-tight block">
                    Dev Console
                  </span>
                  <span className="font-mono text-[9px] text-brand-charcoal/50 block">
                    Floating Rail Dock
                  </span>
                </div>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-brand-charcoal/60 hover:bg-brand-cream/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Groups */}
            <div className="flex-1 overflow-y-auto space-y-4 py-1">
              {NAV_GROUPS.map((group) => (
                <div key={group.groupTitle} className="space-y-1">
                  <span className="px-3 font-mono text-[9.5px] font-black tracking-wider text-brand-charcoal/40 uppercase block">
                    {group.groupTitle}
                  </span>
                  <div className="space-y-0.5">
                    {group.items.map(({ href, emoji, label }) => {
                      const isActive = pathname === href;
                      return (
                        <Link
                          key={href}
                          href={href}
                          className={`flex items-center gap-3 px-2.5 py-1.5 rounded-xl text-[12px] font-bold transition-all ${
                            isActive
                              ? 'bg-brand-dark text-white shadow-xs'
                              : 'text-brand-charcoal/70 hover:bg-brand-cream/60 hover:text-brand-charcoal'
                          }`}
                        >
                          <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[16px] transition-all ${
                              isActive ? 'bg-white/15' : 'bg-brand-cream/80 group-hover:bg-white'
                            }`}
                          >
                            <Glyph e={emoji} />
                          </div>
                          <span className="truncate">{label}</span>
                          {isActive && (
                            <span className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-terracotta" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile Footer Profile */}
            <div className="pt-3 border-t border-brand-beige/40 space-y-2">
              <div className="flex items-center gap-2.5 px-2 py-1 bg-brand-cream/30 rounded-xl border border-brand-beige/40">
                <div className="w-7 h-7 rounded-full bg-brand-dark text-white flex items-center justify-center font-bold text-[11px]">
                  {profile?.full_name?.charAt(0)?.toUpperCase() ?? 'D'}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[8.5px] font-mono font-bold text-brand-terracotta uppercase block leading-none">
                    {profile?.role ?? 'DEVELOPER'}
                  </span>
                  <p className="text-[11.5px] font-bold text-brand-charcoal truncate">
                    {profile?.full_name ?? 'Dev Admin'}
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-rose-700 bg-rose-50 hover:bg-rose-100 text-[11.5px] font-bold transition-colors"
              >
                <span className="text-[14px]"><Glyph e="🔒" /></span>
                Keluar Konsol
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ── DESKTOP FLOATING COMMAND RAIL (>= md) ── */}
      <aside
        className={`hidden md:flex flex-col shrink-0 my-3 ml-3 rounded-2xl border border-brand-beige/70 bg-white shadow-sm py-4 transition-all duration-300 ease-in-out z-30 select-none ${
          collapsed ? 'w-[72px] px-2.5' : 'w-64 px-3'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`flex items-center pb-3.5 mb-2 border-b border-brand-beige/40 transition-all ${
            collapsed ? 'justify-center' : 'justify-between px-1'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <BrlBadge className={collapsed ? "h-6 max-w-[48px] w-auto shrink-0" : "h-8 w-auto shrink-0"} />
            {!collapsed && (
              <div className="min-w-0">
                <span className="text-[12.5px] font-black text-brand-charcoal uppercase tracking-tight block leading-tight truncate">
                  Dev Console
                </span>
                <span className="font-mono text-[9px] text-brand-charcoal/50 block leading-none">
                  Floating Command Rail
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Group Items */}
        <nav className="flex-1 overflow-y-auto space-y-4 py-1 no-scrollbar">
          {NAV_GROUPS.map((group) => (
            <div key={group.groupTitle} className="space-y-1">
              {!collapsed ? (
                <span className="px-3 font-mono text-[9.5px] font-black tracking-wider text-brand-charcoal/40 uppercase block">
                  {group.groupTitle}
                </span>
              ) : (
                <div className="w-8 mx-auto border-t border-brand-beige/30 my-2" />
              )}

              <div className="space-y-1">
                {group.items.map(({ href, emoji, label }) => {
                  const isActive = pathname === href;
                  return (
                    <Link
                      key={href}
                      href={href}
                      title={collapsed ? label : undefined}
                      className={`group relative flex items-center rounded-xl transition-all duration-150 ${
                        collapsed
                          ? 'h-10 w-10 mx-auto justify-center'
                          : 'h-10 w-full px-2.5 gap-3 justify-start'
                      } ${
                        isActive
                          ? 'bg-brand-dark text-white shadow-xs'
                          : 'text-brand-charcoal/70 hover:bg-brand-cream/60 hover:text-brand-charcoal'
                      }`}
                    >
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[16px] transition-all ${
                          isActive ? 'bg-white/15' : 'bg-brand-cream/80 group-hover:bg-white'
                        }`}
                      >
                        <Glyph e={emoji} />
                      </div>
                      {!collapsed && (
                        <span className={`text-[12.5px] font-bold truncate ${isActive ? 'text-white' : ''}`}>
                          {label}
                        </span>
                      )}

                      {/* Tooltip for Collapsed State */}
                      {collapsed && (
                        <span className="pointer-events-none absolute left-[56px] z-50 whitespace-nowrap rounded-lg bg-brand-dark px-2.5 py-1.5 text-[11px] font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                          {label}
                        </span>
                      )}

                      {/* Active indicator dot */}
                      {isActive && (
                        <span
                          className={`absolute rounded-full bg-brand-terracotta ${
                            collapsed
                              ? '-right-1 top-1/2 h-1.5 w-1.5 -translate-y-1/2'
                              : 'right-3 top-1/2 h-1.5 w-1.5 -translate-y-1/2'
                          }`}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer: User Profile & Collapse Pin */}
        <div className="pt-3 border-t border-brand-beige/40 space-y-2.5">
          {/* User Profile Card */}
          <div
            className={`flex items-center rounded-xl bg-brand-cream/30 border border-brand-beige/40 transition-all ${
              collapsed ? 'justify-center p-1.5' : 'p-2 gap-2.5'
            }`}
          >
            <div
              title={profile?.full_name ?? 'Developer'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-dark text-[11px] font-bold text-white shadow-xs"
            >
              {profile?.full_name?.charAt(0)?.toUpperCase() ?? 'D'}
            </div>
            {!collapsed && (
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[8.5px] font-mono font-bold text-brand-terracotta uppercase tracking-wider leading-none">
                  {profile?.role ?? 'DEVELOPER'}
                </span>
                <p className="text-[11.5px] font-bold text-brand-charcoal truncate leading-tight mt-0.5">
                  {profile?.full_name ?? 'Dev Admin'}
                </p>
              </div>
            )}
            {!collapsed && (
              <button
                onClick={handleLogout}
                title="Keluar Konsol"
                className="p-1.5 rounded-lg text-brand-charcoal/60 hover:bg-rose-50 hover:text-rose-600 transition-colors text-[13px]"
              >
                <Glyph e="🔒" />
              </button>
            )}
          </div>

          {/* Ergonomic Collapse Pin Button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Buka Command Rail' : 'Sembunyikan Command Rail'}
            className={`flex h-8 items-center rounded-xl text-brand-charcoal/50 hover:bg-brand-cream/60 hover:text-brand-charcoal transition-all ${
              collapsed ? 'w-full justify-center' : 'w-full px-2.5 gap-2 justify-center'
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
      </aside>
    </>
  );
}
