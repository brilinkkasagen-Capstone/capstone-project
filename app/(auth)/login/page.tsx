import React from 'react';
import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    /**
     * Outer shell = dark brand background yang "tembus" di sekeliling card.
     * Card island melayang di tengah dengan margin visible — persis model referensi.
     */
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-brand-dark px-5 py-8 font-sans antialiased selection:bg-brand-terracotta/20 selection:text-white">

      {/* ── Ambient BG glows (tetap terlihat di luar card) ───────────── */}
      <div className="pointer-events-none absolute -left-24 top-0 h-[480px] w-[480px] rounded-full bg-brand-terracotta/20 blur-[140px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-[480px] w-[480px] rounded-full bg-brand-bluegray/15 blur-[140px]" />
      <div className="pointer-events-none absolute left-1/3 top-1/2 -translate-y-1/2 h-[200px] w-[200px] rounded-full bg-brand-terracotta/10 blur-[80px]" />

      {/* ── Floating Island Card (border visible, bg shows through) ───── */}
      <div className="relative z-10 w-full max-w-[1020px] overflow-hidden rounded-[28px] border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.45),0_0_0_1px_rgba(255,255,255,0.06)] flex flex-col md:flex-row">

        {/* ══════════════════════════════════════════
            LEFT PANEL — Login Form (Putih / Light)
            ══════════════════════════════════════════ */}
        <div className="relative flex flex-col justify-center bg-[#FDFCFA] px-10 py-12 md:w-[48%] md:min-h-[600px]">

          {/* Subtle top accent stripe */}
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-dark via-brand-terracotta to-transparent" />

          {/* Form content */}
          <div className="w-full max-w-[380px]">
            <LoginForm embedded />
          </div>

          {/* Version footer bottom-left */}
          <p className="absolute bottom-5 left-10 text-[11px] font-medium text-brand-charcoal-muted/40 tracking-wide">
            v2.1.0 &bull; Multi-Outlet &amp; Role Protection
          </p>
        </div>

        {/* ══════════════════════════════════════════
            RIGHT PANEL — Brand Visual (Dark)
            ══════════════════════════════════════════ */}
        <div className="relative flex flex-col justify-center gap-10 overflow-hidden bg-brand-dark px-10 py-12 md:flex-1 md:min-h-[600px]">

          {/* Decorative glows inside right panel */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-terracotta/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-brand-bluegray/10 blur-3xl" />
          <div className="pointer-events-none absolute right-1/4 top-1/3 h-32 w-32 rounded-full bg-brand-terracotta/8 blur-2xl" />

          {/* Subtle grid texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg,transparent,transparent 32px,rgba(255,255,255,1) 32px,rgba(255,255,255,1) 33px),repeating-linear-gradient(90deg,transparent,transparent 32px,rgba(255,255,255,1) 32px,rgba(255,255,255,1) 33px)',
            }}
          />

          {/* Decorative ring accent */}
          <div className="pointer-events-none absolute -right-20 top-1/2 -translate-y-1/2 h-[340px] w-[340px] rounded-full border border-white/5" />
          <div className="pointer-events-none absolute -right-28 top-1/2 -translate-y-1/2 h-[440px] w-[440px] rounded-full border border-white/[0.03]" />

          {/* TOP: Logo row */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="rounded-lg border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.1em] text-white/80 backdrop-blur-sm">
              BANK BRI
            </div>
            <div className="h-3.5 w-[1px] bg-white/20" />
            <div className="rounded-lg bg-brand-terracotta px-3.5 py-1.5 text-[11px] font-black tracking-[0.1em] text-white shadow-md">
              Kas Agen
            </div>
          </div>

          {/* MIDDLE: Headline & features */}
          <div className="relative z-10 flex flex-col gap-6">
            <div>
              <h1 className="text-[30px] font-extrabold leading-[1.2] text-white tracking-tight">
                Sistem Pencatatan Digital{' '}
                <br className="hidden sm:block" />
                Agen BRILink
              </h1>
            </div>

            {/* Feature items */}
            <div className="flex flex-col gap-3.5">
              {[
                { emoji: '💰', label: 'Pencatatan Kas Fisik & Non-Tunai', desc: 'Catat semua transaksi tunai & EDC' },
                { emoji: '🧾', label: 'Cetak Struk Pembayaran Instan', desc: 'Struk langsung dari terminal POS' },
                { emoji: '📊', label: 'Rekap Laporan Shift Otomatis', desc: 'Rekonsiliasi setiap akhir shift' },
              ].map((f) => (
                <div key={f.label} className="flex items-center gap-3.5 group">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brand-terracotta/25 bg-brand-terracotta/12 text-[17px] transition-all group-hover:scale-110 group-hover:bg-brand-terracotta/20">
                    {f.emoji}
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-white/85 leading-tight">{f.label}</p>
                    <p className="text-[11px] text-brand-bluegray/55 mt-0.5">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* BOTTOM: Security badge */}
          <div className="relative z-10">
            <div className="inline-flex w-fit items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-[11.5px] font-medium text-brand-cream-light/60 backdrop-blur-sm">
              <div className="relative h-2 w-2 shrink-0">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative block h-2 w-2 rounded-full bg-emerald-500" />
              </div>
              <span>Sesi Terenkripsi &amp; Terproteksi SSL</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
