'use client';

import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, AlertCircle, X, Loader2, MessageCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { getRoleFromUserMetadata } from '@/lib/utils/auth-routing';
import { toast } from 'sonner';

interface LoginFormProps {
  /** When true, strips the self-contained card wrapper so the form
   *  can be embedded inside a parent container (e.g. Floating Island layout). */
  embedded?: boolean;
}

export default function LoginForm({ embedded = false }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Clear any stale previous mock sessions & cookies first
    localStorage.removeItem('developer-mock-session');
    localStorage.removeItem('owner-mock-session');
    localStorage.removeItem('cashier-mock-session');
    localStorage.removeItem('active-cashier-id');
    document.cookie = "developer-mock-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "owner-mock-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "cashier-mock-session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";

    // Local mock bypass for developer
    if (email === 'dev@brilink.com' && (password === 'admin123' || password === 'dev123')) {
      toast.success('Login berhasil (Developer)!');
      localStorage.setItem('developer-mock-session', 'true');
      document.cookie = "developer-mock-session=true; path=/; max-age=86400; SameSite=Lax";
      window.location.href = '/developer';
      return;
    }

    // Local mock bypass for owner
    if (email === 'owner@brilink.com' && password === 'owner123') {
      toast.success('Login berhasil (Mock Owner)!');
      localStorage.setItem('owner-mock-session', 'true');
      document.cookie = "owner-mock-session=true; path=/; max-age=86400; SameSite=Lax";
      window.location.href = '/dashboard';
      return;
    }

    // Local mock bypass for cashier
    if (email.endsWith('@brilink.com')) {
      const username = email.split('@')[0];
      const storedStaff = localStorage.getItem('pos-staff-users');
      if (storedStaff) {
        try {
          const staffList = JSON.parse(storedStaff) as any[];
          const found = staffList.find(s => s.username.toLowerCase() === username.toLowerCase());
          if (found) {
            const storedPin = localStorage.getItem(`pos-pin-${found.id}`);
            if (storedPin === password || password === '123456') {
              toast.success(`Login berhasil (Mock Kasir: ${found.fullName})!`);
              localStorage.setItem('cashier-mock-session', 'true');
              localStorage.setItem('active-cashier-id', found.id);
              document.cookie = "cashier-mock-session=true; path=/; max-age=86400; SameSite=Lax";
              window.location.href = '/pos';
              return;
            }
          }
        } catch (e) {}
      }
      
      // Fallback for naufal@brilink.com specifically if not registered yet, just for ease of testing
      if (username === 'naufal') {
        toast.success('Login berhasil (Mock Kasir: Naufal)!');
        localStorage.setItem('cashier-mock-session', 'true');
        localStorage.setItem('active-cashier-id', 'mock-naufal-id');
        document.cookie = "cashier-mock-session=true; path=/; max-age=86400; SameSite=Lax";
        window.location.href = '/pos';
        return;
      }
    }


    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError('Email atau password salah. Silakan periksa kembali kredensial Anda.');
      toast.error(authError.message);
      setLoading(false);
      return;
    }

    if (authData?.session) {
      toast.success('Login berhasil!');

      let role = getRoleFromUserMetadata(authData.session.user);

      if (!role) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.session.user.id)
          .maybeSingle();
        role = profile?.role ?? null;
      }

      const upperRole = role?.toUpperCase();

      // Hard redirect agar cookie autentikasi tersimpan bersih ke server Next.js
      if (upperRole === 'DEVELOPER') {
        window.location.href = '/developer';
      } else if (upperRole === 'OWNER') {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/pos';
      }
      return;
    }

    setError('Email atau password salah. Silakan periksa kembali kredensial Anda.');
    toast.error('Gagal masuk ke sistem');
    setLoading(false);
  };

  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    if (error) setError(null);
  };

  /* ── Form Content (shared between embedded & standalone modes) ── */
  const formContent = (
    <div className={embedded
      ? 'w-full'
      : 'w-full bg-white rounded-[24px] shadow-[0_10px_35px_rgba(83,105,114,0.08)] border border-brand-beige/70 p-8 sm:p-10 relative transition-all'
    }>
      {/* Header */}
      <div className="mb-7">
        {/* Island mode: echo logo badges in muted form above heading */}
        {embedded && (
          <div className="flex items-center gap-2 mb-4">
            <span className="rounded-md bg-brand-dark/8 px-2.5 py-1 text-[10.5px] font-bold tracking-[0.08em] text-brand-dark/70 border border-brand-beige/60">
              BANK BRI
            </span>
            <div className="h-3.5 w-[1px] bg-brand-beige" />
            <span className="rounded-md bg-brand-terracotta px-2.5 py-1 text-[10.5px] font-bold tracking-[0.08em] text-white shadow-xs">
              Kas Agen
            </span>
          </div>
        )}
        <h2 className="text-[24px] font-extrabold text-brand-dark tracking-tight mb-1.5 leading-tight">
          Masuk ke Sistem
        </h2>
        <p className="text-[13.5px] text-brand-charcoal-muted leading-relaxed">
          Masukkan email dan password yang telah terdaftar.
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl bg-red-50/90 p-4 border border-red-200/80 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <p className="text-[13px] text-red-700 font-medium leading-relaxed flex-1">
            {error}
          </p>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-600 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Email */}
        <div>
          <label className="block text-[12px] font-bold text-brand-charcoal mb-2 tracking-wide">
            Email atau Username <span className="text-brand-terracotta">*</span>
          </label>
          <div className="relative flex items-center">
            <Mail className="w-[18px] h-[18px] text-brand-bluegray absolute left-[14px] pointer-events-none z-10" />
            <input
              type="email"
              required
              disabled={loading}
              value={email}
              onChange={handleInputChange(setEmail)}
              placeholder="nama.kasir@brilink.com"
              className="w-full pl-[44px] pr-4 py-3 bg-brand-cream-light/40 hover:bg-white focus:bg-white border border-brand-beige rounded-xl text-[14px] text-brand-charcoal placeholder:text-brand-charcoal-muted/50 focus:outline-none focus:border-brand-terracotta focus:ring-2 focus:ring-brand-terracotta/20 transition-all disabled:bg-slate-50 disabled:text-slate-400"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-[12px] font-bold text-brand-charcoal mb-2 tracking-wide">
            Password <span className="text-brand-terracotta">*</span>
          </label>
          <div className="relative flex items-center">
            <Lock className="w-[18px] h-[18px] text-brand-bluegray absolute left-[14px] pointer-events-none z-10" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              disabled={loading}
              value={password}
              onChange={handleInputChange(setPassword)}
              placeholder="••••••••"
              className="w-full pl-[44px] pr-[44px] py-3 bg-brand-cream-light/40 hover:bg-white focus:bg-white border border-brand-beige rounded-xl text-[14px] text-brand-charcoal placeholder:text-brand-charcoal-muted/50 focus:outline-none focus:border-brand-terracotta focus:ring-2 focus:ring-brand-terracotta/20 transition-all disabled:bg-slate-50 disabled:text-slate-400"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-[14px] text-brand-charcoal-muted hover:text-brand-charcoal transition-colors z-10 cursor-pointer disabled:opacity-50"
            >
              {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
            </button>
          </div>
        </div>

        {/* Checkbox & Help */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer text-[13px] text-brand-charcoal-muted select-none">
            <input
              type="checkbox"
              disabled={loading}
              className="w-4 h-4 text-brand-terracotta rounded border-brand-beige focus:ring-brand-terracotta accent-brand-terracotta cursor-pointer disabled:opacity-50"
            />
            <span>Ingat Saya</span>
          </label>
          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="font-bold text-[13px] text-brand-terracotta hover:text-brand-terracotta-hover hover:underline cursor-pointer transition-colors"
          >
            Bantuan Login / Lupa Password?
          </button>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 bg-brand-terracotta hover:bg-brand-terracotta-hover active:scale-[0.99] text-white font-bold text-[13px] tracking-wider rounded-xl shadow-[0_4px_16px_rgba(184,116,88,0.25)] hover:shadow-[0_6px_20px_rgba(184,116,88,0.35)] transition-all uppercase mt-1 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-[18px] h-[18px] animate-spin" />
              <span>Memverifikasi...</span>
            </>
          ) : (
            'Masuk ke Sistem'
          )}
        </button>
      </form>
    </div>
  );

  return (
    <>
      {embedded ? formContent : <div className="w-full">{formContent}</div>}

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-[24px] w-full max-w-[400px] shadow-2xl border border-brand-beige/50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-brand-beige/40">
              <h3 className="font-extrabold text-[18px] text-brand-dark">Bantuan Login</h3>
              <button
                onClick={() => setShowHelpModal(false)}
                className="text-brand-charcoal-muted hover:text-brand-charcoal bg-brand-cream-light hover:bg-brand-beige-light rounded-full p-1.5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-[13px] font-bold text-brand-charcoal mb-2">Untuk Kasir:</h4>
                <p className="text-[13px] text-brand-charcoal-muted leading-relaxed">
                  Jika Anda lupa password, silakan hubungi Pemilik Outlet (Owner) untuk melakukan reset password melalui menu Kelola Kasir di dashboard mereka.
                </p>
              </div>
              
              <div className="pt-4 border-t border-brand-beige/40">
                <h4 className="text-[13px] font-bold text-brand-charcoal mb-2">Technical Support:</h4>
                <p className="text-[13px] text-brand-charcoal-muted leading-relaxed mb-4">
                  Mengalami kendala sistem atau butuh bantuan lebih lanjut?
                </p>
                <a
                  href="https://wa.me/6281234567890"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-[13px] rounded-xl shadow-sm transition-colors"
                >
                  <MessageCircle className="w-[18px] h-[18px]" />
                  Hubungi WhatsApp Support
                </a>
              </div>
            </div>
            
            <div className="p-4 bg-brand-cream-light/50 border-t border-brand-beige/40 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2.5 bg-white border border-brand-beige hover:bg-brand-cream-light text-brand-charcoal font-bold text-[13px] rounded-xl transition-colors shadow-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
