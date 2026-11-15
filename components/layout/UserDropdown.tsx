"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getAutoShift } from "@/lib/utils/shift";
import { LogOut, Clock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useActiveShift } from "@/lib/hooks/useShift";
import { ShiftClosingModal } from "../shift/ShiftClosingModal";

export function UserDropdown({ userProfile }: { userProfile?: any }) {
  const router = useRouter();
  const supabase = createClient();
  const [isOpen, setIsOpen] = useState(false);
  const [loginTime, setLoginTime] = useState<string>("");
  const { data: activeShift } = useActiveShift(userProfile?.id);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);

  useEffect(() => {
    // Tangkap jam realtime saat komponen di-mount / login
    const now = new Date();
    setLoginTime(now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB");
  }, []);

  const currentShift = getAutoShift();

  const handleLogout = async () => {
    if (userProfile?.role === 'kasir' && activeShift) {
      setIsOpen(false);
      setIsShiftModalOpen(true);
      toast.info("Harap tutup shift kasir terlebih dahulu sebelum logout.");
      return;
    }

    try {
      await supabase.auth.signOut();
      toast.success("Berhasil keluar dari akun");
      router.push("/login");
      router.refresh();
    } catch (error) {
      toast.error("Gagal melakukan logout");
    }
  };

  const initial = userProfile?.full_name?.charAt(0) || userProfile?.email?.charAt(0) || "K";
  const isShiftOpen = activeShift?.status === 'open' || Boolean(activeShift);
  const displayName = userProfile?.full_name ? userProfile.full_name.split(' ').slice(0, 2).join(' ') : "Kasir";

  return (
    <div className="relative">
      {/* Integrated Profile & Shift Capsule Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-brand-beige/80 bg-brand-cream/50 hover:bg-white hover:border-brand-bluegray transition-all shadow-2xs group cursor-pointer"
        title="Menu Profil & Shift Kasir"
      >
        {/* Avatar Circle */}
        <div className="w-8 h-8 rounded-full bg-brand-dark text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform">
          {initial.toUpperCase()}
        </div>

        {/* User Name & Role (desktop/tablet) */}
        <div className="hidden sm:flex flex-col text-left leading-none min-w-0 pr-1">
          <span className="text-[12px] font-bold text-brand-charcoal truncate max-w-[110px]">
            {displayName}
          </span>
          <span className="text-[9px] font-semibold text-brand-charcoal/50 uppercase tracking-wider mt-0.5">
            {userProfile?.role || 'KASIR'}
          </span>
        </div>

        {/* Live Shift Status Badge Capsule */}
        <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-bold border transition-colors ${
          isShiftOpen
            ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
            : 'bg-brand-cream text-brand-charcoal/60 border-brand-beige'
        }`}>
          <span className={`w-2 h-2 rounded-full shrink-0 ${
            isShiftOpen ? 'bg-emerald-500 animate-pulse' : 'bg-brand-bluegray/50'
          }`} />
          <span className="hidden md:inline">
            {isShiftOpen ? (currentShift.name || 'Shift Aktif') : 'Shift Tutup'}
          </span>
        </div>
      </button>

      {/* Popover Card */}
      {isOpen && (
        <>
          {/* Backdrop Click Outside */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          <div className="absolute right-0 mt-2 w-72 bg-[#FAF8F5] rounded-xl shadow-xl border border-brand-beige z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
            {/* User Details */}
            <div className="p-4 bg-brand-cream/60 border-b border-brand-beige/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-brand-dark text-white font-bold flex items-center justify-center text-base shadow-xs">
                  {initial.toUpperCase()}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-bold text-brand-charcoal text-sm truncate">{userProfile?.full_name || "Kasir BRILink"}</p>
                  <p className="text-xs text-brand-charcoal/60 truncate">{userProfile?.email || "kasir@brilink.com"}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold bg-brand-terracotta/20 text-brand-dark border border-brand-terracotta/30 rounded-md">
                    {userProfile?.role || "KASIR"}
                  </span>
                </div>
              </div>
            </div>

            {/* Shift Realtime Info */}
            <div className="p-3 bg-[#FAF8F5] border-b border-brand-beige/70">
              <div className="p-2.5 rounded-lg bg-brand-cream/40 border border-brand-beige/70 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-brand-charcoal/70">
                  <span className="flex items-center gap-1.5 font-medium"><Clock className="w-3.5 h-3.5" /> Login</span>
                  <span className="font-semibold text-brand-charcoal">{loginTime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-brand-charcoal/70 font-medium"><ShieldCheck className="w-3.5 h-3.5" /> Shift</span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${currentShift.color}`}>
                    {currentShift.name}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-1.5">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Keluar / Logout
              </button>
            </div>
          </div>
        </>
      )}
      {isShiftModalOpen && typeof document !== 'undefined' &&
        createPortal(
          <ShiftClosingModal
            isOpen={isShiftModalOpen}
            onClose={() => setIsShiftModalOpen(false)}
          />,
          document.body
        )
      }
    </div>
  );
}
