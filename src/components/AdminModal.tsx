import React, { useState } from 'react';
import { Lock, X, AlertCircle, ShieldCheck, Coffee, Check, Power, Database } from 'lucide-react';
import { signInAdminWithSupabase } from '../utils/supabaseClient';
import { useModalDismiss } from '../hooks/useModalDismiss';
import type { TranslationCopy } from '../i18n/translations';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAdmin: boolean;
  onLoginSuccess: () => void;
  onLogoutAdmin: () => void;
  isSupportEnabled: boolean;
  onToggleSupport: (enabled: boolean) => void;
  totalRoutes: number;
  t: TranslationCopy['adminModal'];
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
  t,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useModalDismiss(isOpen, onClose);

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
      setErrorMsg(result.error || t.authFailed);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="anim-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-md"
    >
      <div className="anim-modal-panel w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          title={t.closeTitle}
        >
          <X className="w-4 h-4" />
        </button>

        {isAdmin ? (
          /* ========================================================
             LOGGED IN: ADMIN CONTROL DASHBOARD
             ======================================================== */
          <div className="flex flex-col gap-5">
            {/* Header */}
            <div className="flex items-center gap-3 pb-4 border-b border-[var(--border-primary)]">
              <div className="w-10 h-10 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black uppercase text-[var(--text-primary)] tracking-wider">
                    {t.dashboardTitle}
                  </h3>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <p className="text-[11px] font-mono text-[var(--text-secondary)]">
                  {t.dashboardSubtitle}
                </p>
              </div>
            </div>

            {/* Feature Control: QRIS / Support Toggle */}
            <div className="p-4 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Coffee className="w-4 h-4 text-[var(--text-tertiary)]" />
                  <span className="text-xs font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider">
                    {t.qrisToggleTitle}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 border ${
                    isSupportEnabled
                      ? 'bg-emerald-500/15 border-emerald-500/70 text-[light-dark(#047857,#6ee7b7)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-strong)] text-[var(--text-muted)]'
                  }`}
                >
                  {isSupportEnabled ? t.statusActive : t.statusDisabled}
                </span>
              </div>

              <p className="text-[11px] text-[var(--text-secondary)] font-sans leading-relaxed">
                {t.qrisDescriptionPrefix}
                <strong className="text-[var(--text-primary)]">{t.qrisDescriptionBold}</strong>
                {t.qrisDescriptionSuffix}
              </p>

              {/* Toggle Action Button */}
              <button
                type="button"
                onClick={() => onToggleSupport(!isSupportEnabled)}
                className={`w-full py-2.5 px-4 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                  isSupportEnabled
                    ? 'bg-[var(--bg-surface)] hover:bg-[var(--bg-pill)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                    : 'bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)]'
                }`}
              >
                <Power className="w-3.5 h-3.5" />
                <span>{isSupportEnabled ? t.turnOffButton : t.turnOnButton}</span>
              </button>
            </div>

            {/* Stats & Quick Info */}
            <div className="p-3 bg-[var(--bg-surface-alt)] border border-[var(--border-primary)] flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Database className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                <span>{t.totalRoutesLabel}</span>
              </div>
              <span className="text-[var(--text-primary)] font-bold">
                {t.tracksUnit(totalRoutes)}
              </span>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[var(--btn-primary-hover)] transition-colors flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t.saveAndClose}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onLogoutAdmin();
                  onClose();
                }}
                className="py-2.5 px-4 border border-[var(--border-strong)] hover:border-red-500/50 hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-500 font-mono text-xs uppercase tracking-wider transition-colors"
                title={t.logoutTitle}
              >
                {t.logout}
              </button>
            </div>
          </div>
        ) : (
          /* ========================================================
             LOGGED OUT: PASSWORD LOGIN FORM
             ======================================================== */
          <>
            <div className="flex flex-col items-center text-center gap-3 mb-5">
              <div className="w-10 h-10 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--text-primary)]">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-black uppercase text-[var(--text-primary)] tracking-wider">
                  {t.loginTitle}
                </h3>
                <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                  {t.loginSubtitle}
                </p>
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-3">
              <div>
                <input
                  type="email"
                  required
                  placeholder={t.emailPlaceholder}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg(null);
                  }}
                  autoFocus
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)]"
                />
              </div>

              <div>
                <input
                  type="password"
                  required
                  placeholder={t.passwordPlaceholder}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-strong)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs font-mono px-3 py-2.5 focus:outline-none focus:border-[var(--text-primary)]"
                />
              </div>

              {errorMsg && (
                <div className="flex items-center justify-center gap-1.5 text-red-500 text-xs font-mono text-center">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[var(--btn-primary-hover)] disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isLoading ? t.authenticating : t.authenticate}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
