import React from "react";
import { Plus, ShieldAlert, LogOut, Coffee } from "lucide-react";

interface NavbarProps {
  onOpenUpload: () => void;
  onOpenSupport: () => void;
  isSupportEnabled?: boolean;
  isAdmin?: boolean;
  onLogoutAdmin?: () => void;
  onOpenAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenUpload,
  onOpenSupport,
  isSupportEnabled = true,
  isAdmin = false,
  onLogoutAdmin,
  onOpenAdmin,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1f1f23] bg-[#050505]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand identity */}
        <div className="flex items-center gap-2.5">
          <img
            src="/icon.jpg"
            alt="GPXSHARE Icon"
            className="h-8 w-auto object-contain select-none"
          />
          <div className="flex items-center gap-2">
            <span className="font-black text-white text-base tracking-wider uppercase">
              GPX<span className="text-zinc-400">SHARE</span>
            </span>
            <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase px-1.5 py-0.5 bg-zinc-900 border border-zinc-800">
              BY JOVAN
            </span>
          </div>
        </div>

        {/* Right CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {isAdmin && (
            <div className="flex items-center gap-2 px-2.5 py-1.5 bg-zinc-900 border border-zinc-700 text-white text-xs font-mono">
              <button
                type="button"
                onClick={onOpenAdmin}
                className="flex items-center gap-1.5 hover:text-zinc-300 transition-colors"
                title="Buka Admin Control Panel"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline font-bold">ADMIN ACTIVE</span>
              </button>
              {onLogoutAdmin && (
                <button
                  type="button"
                  onClick={onLogoutAdmin}
                  className="ml-1 text-zinc-400 hover:text-white transition-colors"
                  title="Logout Admin"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* QRIS / Support Button: Shown to all when enabled; if disabled, only admin sees preview badge */}
          {isSupportEnabled ? (
            <button
              type="button"
              onClick={onOpenSupport}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#101014] border border-[#27272a] hover:border-zinc-500 text-zinc-300 hover:text-white text-xs font-mono font-bold tracking-wider uppercase transition-all duration-200 active:scale-95 group"
              title="Support Creator (Traktir Kopi / QRIS)"
            >
              <Coffee className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-colors" />
              <span className="hidden xs:inline sm:inline">SUPPORT</span>
            </button>
          ) : isAdmin ? (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#101014] border border-dashed border-zinc-700 text-zinc-500 hover:text-zinc-300 text-[11px] font-mono tracking-wider uppercase transition-all"
              title="QRIS Support dimatikan untuk pengunjung. Klik untuk buka pengaturan Admin."
            >
              <Coffee className="w-3 h-3 text-zinc-600" />
              <span className="hidden sm:inline">SUPPORT: OFF</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onOpenUpload}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white text-black text-xs font-bold tracking-wider uppercase transition-all duration-200 hover:bg-zinc-200 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Upload GPX</span>
          </button>
        </div>
      </div>
    </header>
  );
};
