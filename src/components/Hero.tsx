import React, { useMemo, useState } from 'react';
import { RotateCw, Trophy, ExternalLink, Activity, Download, MapPin, Route as RouteIcon } from 'lucide-react';
import type { Route, SocialPlatform } from '../types/route';
import { getSocialUrl } from '../types/route';
import type { TranslationCopy } from '../i18n/translations';
import { SocialIcon } from './SocialIcon';

interface HeroProps {
  routes: Route[];
  t: TranslationCopy['hero'];
}

interface ContributorEntry {
  key: string;
  platform: SocialPlatform;
  handle: string;
  url: string;
  routeCount: number;
  totalDownloads: number;
  totalLikes: number;
}

export const Hero: React.FC<HeroProps> = ({ routes, t }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  const stats = useMemo(() => {
    const provinces = new Set<string>();
    let totalDownloads = 0;
    let totalKm = 0;

    for (const r of routes) {
      if (r.province) provinces.add(r.province.trim().toUpperCase());
      totalDownloads += Number(r.downloads || 0);
      totalKm += Number(r.distanceKm || 0);
    }

    return {
      tracks: routes.length,
      downloads: totalDownloads,
      provinces: provinces.size,
      distanceKm: Math.round(totalKm),
    };
  }, [routes]);

  const topContributors = useMemo<ContributorEntry[]>(() => {
    const map = new Map<string, ContributorEntry>();

    for (const r of routes) {
      if (!r.authorPlatform || !r.authorHandle) continue;
      const url = getSocialUrl(r.authorPlatform, r.authorHandle);
      if (!url) continue;

      const cleanHandle = r.authorHandle.replace(/^@/, '').trim();
      const key = `${r.authorPlatform}:${cleanHandle.toLowerCase()}`;
      const existing = map.get(key);

      if (existing) {
        existing.routeCount += 1;
        existing.totalDownloads += Number(r.downloads || 0);
        existing.totalLikes += Number(r.likes || 0);
      } else {
        map.set(key, {
          key,
          platform: r.authorPlatform,
          handle: `@${cleanHandle}`,
          url,
          routeCount: 1,
          totalDownloads: Number(r.downloads || 0),
          totalLikes: Number(r.likes || 0),
        });
      }
    }

    return Array.from(map.values())
      .sort(
        (a, b) =>
          b.routeCount - a.routeCount ||
          b.totalDownloads - a.totalDownloads ||
          b.totalLikes - a.totalLikes
      )
      .slice(0, 3);
  }, [routes]);

  return (
    <section className="relative pt-8 pb-8 sm:pt-12 sm:pb-10 border-b border-[var(--border-primary)] overflow-hidden">
      {/* Background athletic geometry */}
      <div className="anim-ambient-glow absolute right-0 top-0 w-96 h-96 bg-zinc-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7 lg:gap-10">
          {/* Left: Editorial Headline & Narrative */}
          <div className="flex flex-col gap-5 flex-1 min-w-0">
            {/* Top category label */}
            <div
              className="anim-hero-item flex items-center gap-2"
              style={{ '--anim-delay': '0ms' } as React.CSSProperties}
            >
              <span className="w-2 h-2 bg-[var(--text-primary)] inline-block" />
              <span className="text-[11px] font-mono tracking-widest text-[var(--text-secondary)] uppercase">
                {t.badge}
              </span>
            </div>

            {/* Primary Editorial Headline */}
            <div className="flex flex-col">
              <h1
                className="anim-hero-item text-4xl sm:text-6xl xl:text-[68px] font-black tracking-tighter uppercase text-[var(--text-primary)] leading-[0.95]"
                style={{ '--anim-delay': '70ms' } as React.CSSProperties}
              >
                {t.headlineTop}
              </h1>
              <h1
                className="anim-hero-item text-4xl sm:text-6xl xl:text-[68px] font-black tracking-tighter uppercase text-[var(--hero-muted)] leading-[0.95]"
                style={{ '--anim-delay': '140ms' } as React.CSSProperties}
              >
                {t.headlineBottom}
              </h1>
            </div>

            {/* Narrative text */}
            <p
              className="anim-hero-item max-w-xl text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed font-normal"
              style={{ '--anim-delay': '210ms' } as React.CSSProperties}
            >
              {t.subtitle}
            </p>
          </div>

          {/* Right: Interactive 3D Flip Card (Front: Archive Stats | Back: Top 3 Contributors) */}
          <div
            className="anim-hero-item w-full lg:w-[390px] xl:w-[420px] shrink-0 flip-card-scene"
            style={{ '--anim-delay': '180ms' } as React.CSSProperties}
          >
            <div
              onClick={() => setIsFlipped((prev) => !prev)}
              role="button"
              tabIndex={0}
              aria-pressed={isFlipped}
              aria-label={isFlipped ? t.flipToStats : t.flipToTop3}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsFlipped((prev) => !prev);
                }
              }}
              className={`flip-card-inner cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] ${
                isFlipped ? 'is-flipped' : ''
              }`}
            >
              {/* FRONT FACE: Community Archive Stats */}
              <div
                aria-hidden={isFlipped}
                className={`flip-card-face bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] transition-colors flex flex-col justify-between p-4 sm:p-5 ${
                  isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-primary)]">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)] animate-pulse" />
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                      {t.statsBadge}
                    </span>
                  </div>
                  <RotateCw className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                </div>

                {/* 2x2 Metrics Grid */}
                <div className="grid grid-cols-2 gap-2.5 my-3.5 font-mono">
                  <div className="p-3 bg-[var(--bg-surface-muted)] border border-[var(--border-primary)]">
                    <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] uppercase">
                      <RouteIcon className="w-3 h-3" />
                      <span>{t.statsTracks}</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1">
                      {stats.tracks}
                    </div>
                  </div>

                  <div className="p-3 bg-[var(--bg-surface-muted)] border border-[var(--border-primary)]">
                    <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] uppercase">
                      <Download className="w-3 h-3" />
                      <span>{t.statsDownloads}</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1">
                      {stats.downloads}
                    </div>
                  </div>

                  <div className="p-3 bg-[var(--bg-surface-muted)] border border-[var(--border-primary)]">
                    <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] uppercase">
                      <MapPin className="w-3 h-3" />
                      <span>{t.statsProvinces}</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1">
                      {stats.provinces}
                    </div>
                  </div>

                  <div className="p-3 bg-[var(--bg-surface-muted)] border border-[var(--border-primary)]">
                    <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] uppercase">
                      <Activity className="w-3 h-3" />
                      <span>{t.statsDistance}</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-[var(--text-primary)] mt-1">
                      {stats.distanceKm}
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[var(--border-primary)] flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                  <span className="flex items-center gap-1.5 font-bold text-[var(--text-primary)]">
                    <Trophy className="w-3 h-3" />
                    <span>{t.flipToTop3}</span>
                  </span>
                  <span>↻</span>
                </div>
              </div>

              {/* BACK FACE: Top 3 Contributors (Grouped by Social Handle) */}
              <div
                aria-hidden={!isFlipped}
                className={`flip-card-face flip-card-back bg-[var(--bg-surface)] border border-[var(--border-strong)] hover:border-[var(--border-hover)] transition-colors flex flex-col justify-between p-4 sm:p-5 ${
                  !isFlipped ? 'pointer-events-none' : ''
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border-primary)]">
                  <div>
                    <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--text-primary)]">
                      <Trophy className="w-3 h-3" />
                      <span>{t.top3Badge}</span>
                    </div>
                    <p className="text-[10px] font-mono text-[var(--text-muted)] mt-0.5">
                      {t.top3Subtitle}
                    </p>
                  </div>
                  <RotateCw className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                </div>

                {/* Top 3 List */}
                <div className="flex flex-col gap-2 my-3.5 font-mono">
                  {topContributors.length > 0 ? (
                    topContributors.map((item, idx) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 px-3 py-2 bg-[var(--bg-surface-muted)] border border-[var(--border-primary)]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-6 h-6 flex items-center justify-center text-[10px] font-black shrink-0 border ${
                              idx === 0
                                ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]'
                                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-strong)]'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)] hover:underline truncate"
                          >
                            <SocialIcon
                              platform={item.platform}
                              className="w-3 h-3 text-[var(--text-secondary)] shrink-0"
                            />
                            <span className="truncate">{item.handle}</span>
                            <ExternalLink className="w-2.5 h-2.5 opacity-60 shrink-0" />
                          </a>
                        </div>

                        <div className="text-[10px] text-[var(--text-secondary)] shrink-0 text-right">
                          <span className="font-bold text-[var(--text-primary)]">
                            {t.top3RoutesUnit(item.routeCount)}
                          </span>{' '}
                          • {item.totalDownloads} {t.top3DownloadsUnit}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center text-xs font-mono text-[var(--text-muted)] border border-dashed border-[var(--border-strong)]">
                      {t.top3Empty}
                    </div>
                  )}
                </div>

                <div className="pt-2.5 border-t border-[var(--border-primary)] flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                  <span className="font-bold text-[var(--text-primary)]">{t.flipToStats}</span>
                  <span>↻</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
