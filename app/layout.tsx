import React from 'react';
import './globals.css';
import { Providers } from '@/components/providers';

export const metadata = {
  title: 'Kas Agen — BRILink POS Digital',
  description: 'Aplikasi Kasir POS Digital Dual-Balance & Multi-Outlet Agen BRILink',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-brand-cream min-h-screen text-brand-charcoal font-sans antialiased selection:bg-brand-terracotta/20 selection:text-brand-dark">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
