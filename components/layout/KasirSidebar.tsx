'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/hooks/useAuth'
import { useState, useEffect } from 'react'

const navItems = [
  {
    href: '/pos',
    label: 'POS Kasir',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    href: '/shift',
    label: 'Kelola Shift',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    href: '/transactions',
    label: 'Riwayat Transaksi',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12h6m-6 4h4" />
      </svg>
    ),
  },
]

export function KasirSidebar() {
  const pathname = usePathname()
  const { profile, signOut } = useAuth()
  const [isOnline, setIsOnline] = useState(true)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    // Check initial state asynchronously to avoid React 19 setState in effect warning
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        setIsOnline(navigator.onLine)
      }, 0)
    }
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return (
    <aside
      className={`flex flex-col bg-brand-dark border-r border-brand-dark-hover/40 text-white transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-terracotta flex items-center justify-center flex-shrink-0 shadow-sm">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none tracking-tight">BRILink POS</p>
              <p className="text-brand-bluegray text-xs mt-0.5">Digital Kasir</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-brand-cream/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={collapsed ? 'M13 5l7 7-7 7M5 5l7 7-7 7' : 'M11 19l-7-7 7-7m8 14l-7-7 7-7'} />
          </svg>
        </button>
      </div>

      {/* Online Status */}
      <div className={`flex items-center gap-2 px-4 py-2 ${collapsed ? 'justify-center' : ''}`}>
        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isOnline ? 'bg-emerald-400' : 'bg-red-400'} animate-pulse`} />
        {!collapsed && (
          <span className={`text-xs font-medium ${isOnline ? 'text-emerald-300' : 'text-red-300'}`}>
            {isOnline ? 'Online' : 'Offline'}
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                active
                  ? 'bg-brand-terracotta text-white font-semibold shadow-sm'
                  : 'text-brand-cream/80 hover:text-white hover:bg-white/10'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* User Profile */}
      <div className="p-3 border-t border-white/10 space-y-2">
        {!collapsed && profile && (
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-black/15 border border-white/10">
            <div className="w-8 h-8 rounded-full bg-brand-bluegray text-brand-dark flex items-center justify-center flex-shrink-0 font-bold">
              <span className="text-xs">
                {profile.full_name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="overflow-hidden">
              <p className="text-white text-sm font-medium truncate">{profile.full_name}</p>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-brand-terracotta/20 text-brand-cream border border-brand-terracotta/30">
                {profile.role === 'kasir' ? 'Kasir' : profile.role === 'owner' ? 'Owner' : 'Developer'}
              </span>
            </div>
          </div>
        )}
        <button
          onClick={signOut}
          title="Keluar"
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-brand-cream/70 hover:text-red-300 hover:bg-red-500/20 transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {!collapsed && <span className="text-sm font-medium">Keluar</span>}
        </button>
      </div>
    </aside>
  )
}
