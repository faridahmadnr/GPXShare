import React from "react";
import { Plus, ShieldAlert, LogOut, Coffee, Sun, Moon } from "lucide-react";
import type { ResolvedTheme } from "../utils/theme";
import type { Language, TranslationCopy } from "../i18n/translations";

interface NavbarProps {
  onOpenUpload: () => void;
  onOpenSupport: () => void;
  isSupportEnabled?: boolean;
  isAdmin?: boolean;
  onLogoutAdmin?: () => void;
  onOpenAdmin?: () => void;
  theme: ResolvedTheme;
  onToggleTheme: () => void;
  language: Language;
  onToggleLanguage: () => void;
  t: TranslationCopy["navbar"];
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenUpload,
  onOpenSupport,
  isSupportEnabled = true,
  isAdmin = false,
  onLogoutAdmin,
  onOpenAdmin,
  theme,
  onToggleTheme,
  language,
  onToggleLanguage,
  t,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-primary)] bg-[var(--bg-header)] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Brand identity */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <img
            src="/icon.jpg"
            alt="GPXSHARE Icon"
            style={{
              filter: "var(--logo-filter)",
              mixBlendMode: "var(--logo-blend)" as React.CSSProperties["mixBlendMode"],
            }}
            className="h-7 sm:h-8 w-auto object-contain select-none shrink-0"
          />
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-black text-[var(--text-primary)] text-sm sm:text-base tracking-wider uppercase whitespace-nowrap">
              GPX<span className="text-[var(--text-secondary)]">SHARE</span>
            </span>
            <span className="hidden md:inline-block text-[9px] font-mono tracking-widest text-[var(--text-secondary)] uppercase px-1.5 py-0.5 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)]">
              BY JOVAN
            </span>
          </div>
        </div>

        {/* Right CTA & Controls */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          {isAdmin && (
            <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1.5 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-mono">
              <button
                type="button"
                onClick={onOpenAdmin}
                className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                title={t.openAdminTitle}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                <span className="hidden md:inline font-bold">{t.adminActive}</span>
              </button>
              {onLogoutAdmin && (
                <button
                  type="button"
                  onClick={onLogoutAdmin}
                  className="hidden sm:inline-flex ml-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  title={t.logoutAdminTitle}
                >
                  <LogOut className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Language Toggle (EN / ID) */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="flex items-center justify-center px-2 py-1.5 sm:px-2.5 sm:py-2 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-[10px] sm:text-[11px] font-mono font-bold tracking-wider uppercase transition-all duration-200 active:scale-95"
            title={t.switchLangTitle}
            aria-label={t.switchLangTitle}
          >
            <span>{language.toUpperCase()}</span>
          </button>

          {/* Theme Toggle (Dark / White) */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center justify-center p-1.5 sm:p-2 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all duration-200 active:scale-95"
            title={theme === "dark" ? t.switchToLight : t.switchToDark}
            aria-label={theme === "dark" ? t.switchToLight : t.switchToDark}
          >
            {theme === "dark" ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
          </button>

          {/* QRIS / Support Button: Shown to all when enabled; if disabled, only admin sees preview badge */}
          {isSupportEnabled ? (
            <button
              type="button"
              onClick={onOpenSupport}
              className="flex items-center gap-1.5 p-1.5 sm:px-3 sm:py-2 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] text-xs font-mono font-bold tracking-wider uppercase transition-all duration-200 active:scale-95 group"
              title={t.supportTitle}
            >
              <Coffee className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors" />
              <span className="hidden sm:inline">{t.support}</span>
            </button>
          ) : isAdmin ? (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 bg-[var(--bg-surface-muted)] border border-dashed border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-primary)] text-[11px] font-mono tracking-wider uppercase transition-all"
              title={t.supportOffTitle}
            >
              <Coffee className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
              <span className="hidden sm:inline">{t.supportOff}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onOpenUpload}
            className="flex items-center gap-1 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all duration-200 hover:bg-[var(--btn-primary-hover)] active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
            <span className="sm:hidden">UPLOAD</span>
            <span className="hidden sm:inline">{t.uploadGpx}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
