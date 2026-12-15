import React from "react";
import { Coffee, X, Heart, Sparkles } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useModalDismiss } from "../hooks/useModalDismiss";
import type { TranslationCopy } from "../i18n/translations";

// Official Decoded QRIS Payload for Jovan (Farid Ahmad Nur Rahman)
const OFFICIAL_QRIS_PAYLOAD =
  "00020101021126610014COM.GO-JEK.WWW01189360091439122025470210G9122025470303UMI51440014ID.CO.QRIS.WWW0215ID10266195691340303UMI5204899953033605802ID5922FARID AHMAD NUR RAHMAN6006SLEMAN61055558162070703A01630405DA";

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationCopy["supportModal"];
}

export const SupportModal: React.FC<SupportModalProps> = ({
  isOpen,
  onClose,
  t,
}) => {
  useModalDismiss(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="anim-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-md"
    >
      <div className="anim-modal-panel relative w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[var(--border-primary)] flex items-center justify-between bg-[var(--bg-surface-alt)]">
          <div className="flex items-center gap-2">
            <Coffee className="w-4 h-4 text-[var(--text-primary)]" />
            <span className="text-[11px] font-mono uppercase tracking-widest text-[var(--text-tertiary)] font-bold">
              {t.header}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-pill)] transition-colors"
            title={t.closeTitle}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 flex flex-col items-center text-center gap-5">
          {/* Narrative */}
          <div className="flex flex-col gap-1.5">
            <div className="inline-flex items-center justify-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[var(--text-secondary)]">
              <Sparkles className="w-3 h-3 text-[var(--text-primary)]" />
              <span>{t.badge}</span>
            </div>
            <h3 className="text-base font-black tracking-tight text-[var(--text-primary)] uppercase font-sans">
              {t.title}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] font-sans leading-relaxed max-w-xs">
              {t.description}
            </p>
          </div>

          {/* Pure Vector Generated QRIS Frame (white quiet-zone maintained for reliable scanning) */}
          <div className="p-3 bg-white rounded-xl shadow-md border border-zinc-200 flex flex-col items-center">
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
            <span className="text-[var(--text-primary)] text-xs font-bold uppercase tracking-wider">
              FARID AHMAD NUR RAHMAN
            </span>
            <span className="px-2.5 py-0.5 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] text-[var(--text-tertiary)] text-[10px] uppercase tracking-wider font-bold">
              {t.scanBadge}
            </span>
            <span className="text-[10px] text-[var(--text-muted)] font-sans">
              BCA • Mandiri • BRI • GoPay • OVO • Dana • ShopeePay
            </span>
          </div>

          {/* Footer note */}
          <div className="pt-2 border-t border-[var(--border-primary)] w-full flex items-center justify-center gap-1.5 text-[var(--text-secondary)] text-[11px] font-mono">
            <Heart className="w-3.5 h-3.5 fill-[var(--text-primary)] text-[var(--text-primary)]" />
            <span>{t.thanks}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
