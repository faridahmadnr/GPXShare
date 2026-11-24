import React from "react";
import { Coffee, X, QrCode, Heart, Sparkles } from "lucide-react";

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-[#0c0c0f] border border-[#27272a] shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#1f1f23] flex items-center justify-between bg-[#08080a]">
          <div className="flex items-center gap-2">
            <Coffee className="w-4 h-4 text-white" />
            <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-300 font-bold">
              DUKUNG // TRAKTIR KOPI
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 flex flex-col items-center text-center gap-5">
          {/* Narrative */}
          <div className="flex flex-col gap-1.5">
            <div className="inline-flex items-center justify-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-zinc-400">
              <Sparkles className="w-3 h-3 text-white" />
              <span>COMMUNITY SUPPORT</span>
            </div>
            <h3 className="text-base font-black tracking-tight text-white uppercase font-sans">
              TRAKTIR KOPI / ISOTONIK
            </h3>
            <p className="text-xs text-zinc-400 font-sans leading-relaxed max-w-xs">
              Web ini 100% gratis untuk seluruh komunitas pelari. Traktiran kopi dari kamu sangat berarti untuk biaya server & kurasi rute baru!
            </p>
          </div>

          {/* Clean Athletic QR Frame */}
          <div className="relative group p-2 bg-white rounded-lg shadow-[0_0_35px_rgba(255,255,255,0.08)] border border-zinc-200 max-w-[240px] sm:max-w-[250px] w-full">
            <div className="relative aspect-square w-full bg-white flex items-center justify-center overflow-hidden rounded">
              <img
                src="/qris.jpg"
                alt="QRIS Donasi Jovan"
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  const fallback = e.currentTarget.parentElement?.querySelector(".qris-fallback");
                  if (fallback) (fallback as HTMLElement).style.display = "flex";
                }}
              />
              <div className="qris-fallback hidden flex-col items-center justify-center gap-2 text-zinc-800 p-4 text-center">
                <QrCode className="w-12 h-12 text-zinc-800 stroke-[1.5]" />
                <span className="text-[10px] font-mono font-bold uppercase">
                  FOTO QRIS BELUM DITEMUKAN
                </span>
              </div>
            </div>
          </div>

          {/* Scan Info Badge */}
          <div className="flex flex-col items-center gap-1 text-[11px] font-mono">
            <span className="px-2.5 py-0.5 bg-zinc-900 border border-zinc-800 text-zinc-300 text-[10px] uppercase tracking-wider font-bold">
              SCAN VIA ALL M-BANKING & E-WALLET
            </span>
            <span className="text-[10px] text-zinc-500 font-sans">
              BCA • Mandiri • BRI • GoPay • OVO • Dana • ShopeePay
            </span>
          </div>

          {/* Footer note */}
          <div className="pt-2 border-t border-[#1a1a20] w-full flex items-center justify-center gap-1.5 text-zinc-400 text-[11px] font-mono">
            <Heart className="w-3.5 h-3.5 fill-white text-white" />
            <span>Terima kasih banyak atas apresiasinya!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
