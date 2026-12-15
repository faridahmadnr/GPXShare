import React from 'react';
import { Lock, ShieldAlert, ArrowUp } from 'lucide-react';
import { SocialIcon } from './SocialIcon';
import type { TranslationCopy } from '../i18n/translations';

interface FooterProps {
  isAdmin: boolean;
  onOpenAdmin: () => void;
  onLogoutAdmin: () => void;
  t: TranslationCopy['footer'];
}

export const Footer: React.FC<FooterProps> = ({
  isAdmin,
  onOpenAdmin,
  onLogoutAdmin,
  t,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 border-t border-[var(--border-primary)] bg-[var(--bg-page)] text-[var(--text-muted)] font-mono text-xs">
      {/* Top Tier: Brand identity & Contact section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Brand identity & mission */}
        <div className="flex flex-col gap-2 max-w-md">
          <div className="flex items-center gap-2.5">
            <img
              src="/icon.jpg"
              alt="GPXSHARE Icon"
              style={{
                filter: 'var(--logo-filter)',
                mixBlendMode: 'var(--logo-blend)' as React.CSSProperties['mixBlendMode'],
              }}
              className="h-7 w-auto object-contain select-none"
            />
            <span className="font-black text-[var(--text-primary)] text-base tracking-wider uppercase">
              GPX<span className="text-[var(--text-secondary)]">SHARE</span>
            </span>
          </div>
          <p className="text-[11px] font-sans text-[var(--text-secondary)] leading-relaxed">
            {t.mission}
          </p>
        </div>

        {/* Contact Me / Social Links */}
        <div className="flex flex-col gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[var(--text-secondary)] font-bold">
            <span className="w-1.5 h-1.5 bg-[var(--text-primary)] inline-block" />
            <span>{t.contactMe}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://www.instagram.com/faridahmadnrr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all text-xs group"
            >
              <SocialIcon
                platform="instagram"
                className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors"
              />
              <span>@faridahmadnrr</span>
            </a>

            <a
              href="https://www.tiktok.com/@user2005072024434"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all text-xs group"
            >
              <SocialIcon
                platform="tiktok"
                className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors"
              />
              <span>@jovvannoo</span>
            </a>

            <a
              href="https://www.strava.com/athletes/124050787"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all text-xs group"
            >
              <SocialIcon
                platform="strava"
                className="w-3.5 h-3.5 text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors"
              />
              <span>@Jovano</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Micro-Bar: Official Copyright & Controls */}
      <div className="border-t border-[var(--border-primary)] py-5 bg-[var(--bg-footer-bottom)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          {/* Copyright */}
          <div className="text-[var(--text-muted)] text-center sm:text-left">
            <span>© {new Date().getFullYear()} </span>
            <span className="text-[var(--text-tertiary)] font-bold">GPXSHARE</span>
            <span> by </span>
            <span className="text-[var(--text-primary)] font-bold">Jovan</span>
            <span>. {t.rights}</span>
          </div>

          {/* Right Status & Actions */}
          <div className="flex items-center gap-4 text-xs">
            {/* Live Status indicator */}
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)] text-[10px] uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)] animate-pulse" />
              <span>{t.archiveActive}</span>
            </div>

            <span className="text-[var(--border-strong)]">•</span>

            {/* Back to top button */}
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-[10px] uppercase tracking-wider"
              title={t.scrollToTopTitle}
            >
              <span>{t.top}</span>
              <ArrowUp className="w-3 h-3" />
            </button>

            <span className="text-[var(--border-strong)]">•</span>

            {/* Admin Toggle */}
            {isAdmin ? (
              <button
                onClick={onLogoutAdmin}
                className="flex items-center gap-1 px-2 py-0.5 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors uppercase font-mono tracking-wider text-[10px]"
              >
                <ShieldAlert className="w-3 h-3 text-[var(--text-primary)]" />
                <span>{t.adminLogout}</span>
              </button>
            ) : (
              <button
                onClick={onOpenAdmin}
                className="text-[var(--text-subtle)] hover:text-[var(--text-secondary)] transition-colors p-0.5"
                title={t.adminAccessTitle}
              >
                <Lock className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
