'use client';

import { Menu } from 'lucide-react';

interface OwnerPageHeaderProps {
  /** Emoji yang ditampilkan di icon container kiri */
  emoji: string;
  /** Judul utama halaman */
  title: string;
  /** Subtitle / deskripsi singkat halaman */
  subtitle?: string;
  /** Callback untuk membuka mobile sidebar */
  onMenuClick: () => void;
  /** Slot untuk action buttons di sisi kanan (opsional) */
  actions?: React.ReactNode;
}

/**
 * OwnerPageHeader — Header halaman role Owner yang selaras dengan style Kasir.
 * Menggunakan rounded card + gradient accent stripe terracotta ↔ dark.
 * Ditempatkan di dalam `flex flex-1 flex-col` pada setiap halaman owner.
 *
 * Tidak mengandung business logic, data fetching, atau auth.
 */
export function OwnerPageHeader({
  emoji,
  title,
  subtitle,
  onMenuClick,
  actions,
}: OwnerPageHeaderProps) {
  return (
    <header className="shrink-0 my-3 mx-4 sm:mx-5 rounded-2xl border border-brand-beige/70 bg-white shadow-sm px-4 sm:px-5 py-3 relative overflow-hidden z-20 transition-all">
      {/* Gradient accent stripe — identik dengan Kasir Header */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-dark via-brand-terracotta to-brand-dark/40" />

      <div className="flex items-center justify-between gap-3 min-h-[36px]">

        {/* ── Zona Kiri: Hamburger Mobile + Emoji Icon + Title ── */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Hamburger mobile — menggunakan Lucide Menu (bukan SVG inline) */}
          <button
            onClick={onMenuClick}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-brand-charcoal/70 hover:bg-brand-beige/40 hover:text-brand-charcoal lg:hidden transition-colors"
            title="Buka Menu Navigasi"
            type="button"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            {/* Emoji icon container */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-cream/80 border border-brand-beige/50 text-[18px] shadow-2xs">
              {emoji}
            </div>

            {/* Title + Subtitle */}
            <div className="min-w-0">
              <h1 className="text-[15px] font-bold text-brand-charcoal leading-tight truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-[11px] text-brand-charcoal-muted font-medium truncate hidden sm:block mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Zona Kanan: Action Buttons (opsional) ── */}
        {actions && (
          <div className="flex items-center gap-2 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
