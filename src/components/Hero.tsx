import React from 'react';
import type { TranslationCopy } from '../i18n/translations';

interface HeroProps {
  t: TranslationCopy['hero'];
}

export const Hero: React.FC<HeroProps> = ({ t }) => {
  return (
    <section className="relative pt-8 pb-8 sm:pt-12 sm:pb-10 border-b border-[var(--border-primary)] overflow-hidden">
      {/* Background athletic geometry */}
      <div className="absolute right-0 top-0 w-96 h-96 bg-zinc-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5">
          {/* Top category label */}
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[var(--text-primary)] inline-block" />
            <span className="text-[11px] font-mono tracking-widest text-[var(--text-secondary)] uppercase">
              {t.badge}
            </span>
          </div>

          {/* Primary Editorial Headline */}
          <div className="flex flex-col">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter uppercase text-[var(--text-primary)] leading-[0.95]">
              {t.headlineTop}
            </h1>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter uppercase text-[var(--hero-muted)] leading-[0.95]">
              {t.headlineBottom}
            </h1>
          </div>

          {/* Narrative text */}
          <p className="max-w-2xl text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed font-normal">
            {t.subtitle}
          </p>
        </div>
      </div>
    </section>
  );
};
