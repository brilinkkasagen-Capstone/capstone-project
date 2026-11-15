import React from 'react';

interface BrlBadgeProps {
  className?: string;
  size?: number; // legacy prop compatibility
}

/**
 * BrlBadge — Techno-Geometric Bold Rounded Die-Cut Silhouette Badge
 *
 * Mengimplementasikan logo badge "BRL" sesuai varian kanan pada mockup:
 * 1. Tipografi "BRL" all-caps techno-geometric bold rounded dengan fill putih presisi.
 * 2. Wadah die-cut (#536972) berkontur halus yang memeluk bentuk huruf dengan border putih.
 * 3. Indikator status hijau emerald (#10b981) terintegrasi pada notch tab bagian atas.
 * 4. 100% Pure Vector SVG — sangat tajam, ringan, dan bebas ketergantungan font eksternal.
 */
export function BrlBadge({ className, size }: BrlBadgeProps) {
  // Jika size diberikan secara numerik, jadikan inline height (default h-8 ~ 32px)
  const defaultHeight = size ? Math.round(size * 0.75) : 32;

  return (
    <svg
      viewBox="0 0 114 52"
      height={className ? undefined : defaultHeight}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="BRL Command Rail Logo"
      className={`shrink-0 overflow-visible select-none transition-transform duration-200 hover:scale-105 ${
        className || 'h-8 w-auto'
      }`}
    >
      <defs>
        {/* Drop shadow lembut di bawah badge die-cut */}
        <filter id="brl-badge-shadow" x="-10%" y="-10%" width="125%" height="135%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.18" />
        </filter>

        {/* Gradien halus untuk background abu-abu brand agar berdimensi */}
        <linearGradient id="brl-bg-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#5C737D" />
          <stop offset="100%" stopColor="#4A5F67" />
        </linearGradient>

        {/* Gradien halus untuk huruf BRL agar terlihat timbul/premium */}
        <linearGradient id="brl-text-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EEF2F4" />
        </linearGradient>
      </defs>

      {/* ── LAYER 1: Wadah Die-Cut Silhouette Kontur Luar (#536972) ── */}
      <path
        d="
          M 14 11
          C 22 11 32 11 38 11
          C 42 11 44 13 46 12
          C 47.5 7.5 50.5 3 55 3
          C 59.5 3 62.5 7.5 64 12
          C 66 13 68 11 73 11
          C 78 11 86 11 90 13
          C 94 15 94 20 93 25
          C 92 28 97 29 101 31
          C 106 33 108 37 107 41
          C 106 46 101 48 95 48
          C 80 48 65 48 50 48
          C 35 48 20 48 14 48
          C 8 48 5 44 5 38
          C 5 28 5 20 6 16
          C 7 12 10 11 14 11
          Z
        "
        fill="url(#brl-bg-gradient)"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
        filter="url(#brl-badge-shadow)"
      />

      {/* ── LAYER 2: Huruf Balok Techno-Geometric "B" ── */}
      <path
        fillRule="evenodd"
        d="
          M 19 17
          H 32
          C 36 17 38.5 19 38.5 23
          C 38.5 25.8 36.5 27.8 33 28.5
          C 37 29.2 39 31.5 39 36
          C 39 41 36 43 31 43
          H 19
          C 16 43 14 41 14 38
          V 22
          C 14 19 16 17 19 17
          Z
          M 20 22
          V 26.5
          H 30
          C 32 26.5 33 25.5 33 24.2
          C 33 23 32 22 30 22
          H 20
          Z
          M 20 31.5
          V 37.5
          H 30.5
          C 32.5 37.5 33.5 36.5 33.5 34.5
          C 33.5 32.5 32.5 31.5 30.5 31.5
          H 20
          Z
        "
        fill="url(#brl-text-gradient)"
      />

      {/* ── LAYER 3: Huruf Balok Techno-Geometric "R" ── */}
      <path
        fillRule="evenodd"
        d="
          M 49 17
          H 60
          C 65 17 68 19 68 24
          C 68 28.2 65 30.2 59.5 30.8
          L 67 41.5
          C 67.8 42.6 67 43 65.5 43
          C 64.2 43 63.2 42.4 62.2 41
          L 55.5 31
          H 50
          V 41
          C 50 42.5 49 43 47 43
          C 45 43 44 42.5 44 41
          V 22
          C 44 19 46 17 49 17
          Z
          M 50 22
          V 26.5
          H 59
          C 61.5 26.5 62.5 25.5 62.5 24.2
          C 62.5 23 61.5 22 59 22
          H 50
          Z
        "
        fill="url(#brl-text-gradient)"
      />

      {/* ── LAYER 4: Huruf Balok Techno-Geometric "L" ── */}
      <path
        d="
          M 76 17
          C 78 17 79 18 79 20
          V 37
          H 93.5
          C 95.5 37 97 38.5 97 40
          C 97 41.5 95.5 43 93.5 43
          H 76
          C 74 43 73 41.5 73 39
          V 20
          C 73 18 74 17 76 17
          Z
        "
        fill="url(#brl-text-gradient)"
      />

      {/* ── LAYER 5: Indikator Status Hijau Emerald Terintegrasi ── */}
      <g>
        {/* Glow halus */}
        <circle cx="55" cy="6.5" r="5" fill="#10b981" opacity="0.3" />
        {/* Titik hijau emerald utama */}
        <circle cx="55" cy="6.5" r="3.6" fill="#10b981" stroke="#FFFFFF" strokeWidth="1.4" />
      </g>
    </svg>
  );
}
