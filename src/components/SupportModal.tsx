import React from "react";
import { Coffee, X, QrCode, Heart } from "lucide-react";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-[#0c0c0f] border border-[#27272a] shadow-2xl overflow-hidden my-auto animate-in fade-in duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#1f1f23] flex items-center justify-between bg-[#08080a]">
          <div className="flex items-center gap-2">
            <Coffee className="w-4 h-4 text-zinc-300" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-300 font-bold">
              SUPPORT THE PROJECT
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center text-center gap-5">
          {/* Narrative */}
          <div className="flex flex-col gap-1.5">
            <h3 className="text-base font-black tracking-tight text-white uppercase font-sans">
              BUY ME A COFFEE
            </h3>
            <p className="text-xs text-zinc-400 font-sans leading-relaxed">
              Platform ini 100% gratis untuk komunitas pelari. Traktiran kopi
              atau isotonik dari kamu sangat berarti bagi saya & update rute GPS
              Art baru!
            </p>
          </div>

          {/* QRIS Card Container (White container for camera scan readability) */}
          <div className="w-full max-w-[280px] bg-white p-4 rounded-none border border-zinc-200 shadow-xl flex flex-col items-center gap-2">
            {/* Top QRIS Banner */}
            <div className="w-full flex items-center justify-between border-b border-zinc-200 pb-2">
              <span className="font-mono font-black text-xs text-black tracking-wider">
                QRIS
              </span>
              <span className="text-[10px] font-mono text-zinc-600 font-bold uppercase">
                GOPAY • BCA • DANA
              </span>
            </div>

            {/* QR Code Display Area */}
            <div className="relative w-52 h-52 bg-zinc-50 flex items-center justify-center border border-zinc-200 p-2 my-1 overflow-hidden">
              <img
                src="/qris.jpg"
                alt="QRIS Jovan"
                className="w-full h-full object-contain"
                onError={(e) => {
                  // Fallback if image not yet placed in public/qris.jpg
                  e.currentTarget.style.display = "none";
                  const fallback =
                    e.currentTarget.parentElement?.querySelector(
                      ".qris-fallback",
                    );
                  if (fallback)
                    (fallback as HTMLElement).style.display = "flex";
                }}
              />
              <div className="qris-fallback hidden flex-col items-center justify-center gap-2 text-zinc-800 p-4 text-center">
                <QrCode className="w-14 h-14 text-zinc-800 stroke-[1.5]" />
                <span className="text-[11px] font-mono font-bold leading-tight uppercase">
                  SIMPAN FOTO QRIS DI:
                </span>
                <code className="text-[10px] bg-zinc-200 px-1.5 py-0.5 font-mono text-zinc-700">
                  public/qris.jpg
                </code>
              </div>
            </div>

            {/* Bottom info */}
            <div className="w-full text-center pt-1.5 border-t border-zinc-200">
              <span className="text-[11px] font-mono font-bold text-zinc-900 block uppercase">
                JOVAN // TRACKS GPX
              </span>
              <span className="text-[9px] font-mono text-zinc-500 uppercase">
                Scan dengan m-banking / e-wallet apapun
              </span>
            </div>
          </div>

          {/* Footer note */}
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-mono">
            <Heart className="w-3.5 h-3.5 fill-white text-white" />
            <span>Terima kasih banyak atas dukungannya, Runners!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
