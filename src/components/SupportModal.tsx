import React from "react";
import { Coffee, X, Heart, Sparkles } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

// Official Decoded QRIS Payload for Jovan (Farid Ahmad Nur Rahman)
const OFFICIAL_QRIS_PAYLOAD =
  "00020101021126610014COM.GO-JEK.WWW01189360091439122025470210G9122025470303UMI51440014ID.CO.QRIS.WWW0215ID10266195691340303UMI5204899953033605802ID5922FARID AHMAD NUR RAHMAN6006SLEMAN61055558162070703A01630405DA";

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
              SUPPORT US!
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
              Web ini 100% gratis untuk seluruh komunitas / pelari. Traktiran
              kopi dari kamu sangat berarti untuk kami.
            </p>
          </div>

          {/* Pure Vector Generated QRIS Frame (No PNG/JPG, 100% Crisp Vector SVG) */}
          <div className="p-3 bg-white rounded-xl shadow-[0_0_35px_rgba(255,255,255,0.09)] border border-zinc-200 flex flex-col items-center">
            <QRCodeSVG
              value={OFFICIAL_QRIS_PAYLOAD}
              size={210}
              level="M"
              marginSize={1}
              className="w-48 h-48 sm:w-52 sm:h-52"
            />
          </div>

          {/* Scan Info Badge */}
          <div className="flex flex-col items-center gap-1.5 text-[11px] font-mono">
            <span className="text-white text-xs font-bold uppercase tracking-wider">
              FARID AHMAD NUR RAHMAN
            </span>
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
            <span>Terima kasih banyak atas supportnya!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
