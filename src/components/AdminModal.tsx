import React, { useState } from 'react';
import { Lock, X, AlertCircle, ShieldCheck, Coffee, Check, Power, Database } from 'lucide-react';
import { signInAdminWithSupabase } from '../utils/supabaseClient';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAdmin: boolean;
  onLoginSuccess: () => void;
  onLogoutAdmin: () => void;
  isSupportEnabled: boolean;
  onToggleSupport: (enabled: boolean) => void;
  totalRoutes: number;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isOpen,
  onClose,
  isAdmin,
  onLoginSuccess,
  onLogoutAdmin,
  isSupportEnabled,
  onToggleSupport,
  totalRoutes,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setIsLoading(true);
    setErrorMsg(null);

    const result = await signInAdminWithSupabase(email.trim(), password);
    setIsLoading(false);

    if (result.success) {
      setEmail('');
      setPassword('');
      setErrorMsg(null);
      onLoginSuccess();
    } else {
      setErrorMsg(result.error || 'Authentication failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#0c0c0f] border border-[#27272a] shadow-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
          title="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        {isAdmin ? (
          /* ========================================================
             LOGGED IN: ADMIN CONTROL DASHBOARD
             ======================================================== */
          <div className="flex flex-col gap-5">
            {/* Header */}
            <div className="flex items-center gap-3 pb-4 border-b border-[#1f1f23]">
              <div className="w-10 h-10 bg-white text-black flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black uppercase text-white tracking-wider">
                    SUPER ADMIN DASHBOARD
                  </h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                <p className="text-[11px] font-mono text-zinc-400">
                  Control center by Jovan
                </p>
              </div>
            </div>

            {/* Feature Control: QRIS / Support Toggle */}
            <div className="p-4 bg-[#121217] border border-[#222228] flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Coffee className="w-4 h-4 text-zinc-300" />
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    TOMBOL QRIS // SUPPORT
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 border ${
                    isSupportEnabled
                      ? 'bg-emerald-950/80 border-emerald-500/80 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-500'
                  }`}
                >
                  {isSupportEnabled ? 'ACTIVE (ON)' : 'DISABLED (OFF)'}
                </span>
              </div>

              <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                Atur apakah tombol <strong>[☕ SUPPORT]</strong> ditampilkan di Navbar untuk pengunjung web. Kamu bisa matikan sementara jika belum siap menerima donasi.
              </p>

              {/* Toggle Action Button */}
              <button
                type="button"
                onClick={() => onToggleSupport(!isSupportEnabled)}
                className={`w-full py-2.5 px-4 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  isSupportEnabled
                    ? 'bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700'
                    : 'bg-white hover:bg-zinc-200 text-black'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>
                  {isSupportEnabled
                    ? 'KLIK UNTUK MATIKAN (HIDE DARI PENGUNJUNG)'
                    : 'KLIK UNTUK AKTIFKAN (TAMPILKAN KE PENGUNJUNG)'}
                </span>
              </button>
            </div>

            {/* Stats & Quick Info */}
            <div className="p-3 bg-[#08080a] border border-[#1b1b1f] flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-zinc-400">
                <Database className="w-3.5 h-3.5 text-zinc-500" />
                <span>TOTAL ARSIP RUTE:</span>
              </div>
              <span className="text-white font-bold">{totalRoutes} TRACKS</span>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 bg-white text-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-colors flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>SIMPAN & TUTUP</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onLogoutAdmin();
                  onClose();
                }}
                className="py-2.5 px-4 border border-zinc-800 hover:border-red-500/50 hover:bg-red-950/20 text-zinc-400 hover:text-red-400 font-mono text-xs uppercase tracking-wider transition-colors"
                title="Keluar dari mode admin"
              >
                LOGOUT
              </button>
            </div>
          </div>
        ) : (
          /* ========================================================
             LOGGED OUT: PASSWORD LOGIN FORM
             ======================================================== */
          <>
            <div className="flex flex-col items-center text-center gap-3 mb-5">
              <div className="w-10 h-10 bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-black uppercase text-white tracking-wider">
                  SUPER ADMIN ACCESS
                </h3>
                <p className="text-xs font-mono text-zinc-500 mt-1">
                  Sign in with Supabase Admin credentials
                </p>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-3">
              <div>
                <input
                  type="email"
                  required
                  placeholder="Admin email..."
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  autoFocus
                  className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <input
                  type="password"
                  required
                  placeholder="Enter password..."
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full bg-[#121216] border border-[#27272a] text-white text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-white"
                />
              </div>

              {errorMsg && (
                <div className="flex items-center justify-center gap-1.5 text-red-400 text-xs font-mono text-center">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-white text-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isLoading ? 'AUTHENTICATING...' : 'AUTHENTICATE'}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
