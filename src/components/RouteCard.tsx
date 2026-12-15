import React from 'react';
import { Download, Heart, MapPin, TrendingUp, ExternalLink, Trash2 } from 'lucide-react';
import type { Route } from '../types/route';
import { getSocialUrl } from '../types/route';
import { RouteVectorPreview } from './RouteVectorPreview';
import { SocialIcon } from './SocialIcon';
import type { TranslationCopy } from '../i18n/translations';

interface RouteCardProps {
  route: Route;
  onSelect: (route: Route) => void;
  onLike: (e: React.MouseEvent, routeId: string) => void;
  isLiked?: boolean;
  isAdmin?: boolean;
  onDelete?: (e: React.MouseEvent, routeId: string) => void;
  t: TranslationCopy['routeCard'];
  gpsTrackLabel: string;
  index?: number;
}

export const RouteCard: React.FC<RouteCardProps> = ({
  route,
  onSelect,
  onLike,
  isLiked = false,
  isAdmin = false,
  onDelete,
  t,
  gpsTrackLabel,
  index = 0,
}) => {
  const socialUrl = getSocialUrl(route.authorPlatform, route.authorHandle);

  return (
    <div
      onClick={() => onSelect(route)}
      style={{ '--anim-delay': `${(index % 9) * 45}ms` } as React.CSSProperties}
      className="anim-card-enter group relative bg-[var(--bg-surface)] border border-[var(--border-primary)] hover:border-[var(--border-hover)] hover:-translate-y-1 transition-[transform,border-color,box-shadow] duration-200 cursor-pointer flex flex-col justify-between overflow-hidden"
    >
      {/* Top auto-rendered vector shape preview */}
      <div className="relative aspect-[16/10] w-full bg-[var(--bg-preview)] overflow-hidden">
        <RouteVectorPreview coordinates={route.coordinates} label={gpsTrackLabel} />

        {/* Top Badges & Actions */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1 sm:gap-1.5 z-10">
          {isAdmin && onDelete && (
            <button
              onClick={(e) => onDelete(e, route.id)}
              className="p-1 sm:p-1.5 bg-[var(--bg-badge)] border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--btn-primary-bg)] hover:text-[var(--btn-primary-text)] transition-colors shadow-sm"
              title={t.deleteAdminTitle}
            >
              <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>
          )}
          <div className="px-1.5 sm:px-2 py-0.5 bg-[var(--bg-badge)] backdrop-blur-sm border border-[var(--border-strong)] text-[var(--text-primary)] font-mono font-bold text-[10px] sm:text-xs">
            {route.distanceKm.toFixed(1)} KM
          </div>
        </div>
      </div>

      {/* Content info */}
      <div className="p-3 sm:p-5 flex flex-col flex-grow justify-between gap-2.5 sm:gap-4">
        <div>
          {/* Province & City Meta */}
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-[var(--text-secondary)] uppercase tracking-wider mb-1.5 sm:mb-2">
            <span className="flex items-center gap-1 text-[var(--text-tertiary)] truncate max-w-[70%]">
              <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[var(--text-muted)] flex-shrink-0" />
              <span className="truncate">{route.province}</span>
            </span>
            {route.shapeTag && (
              <span className="px-1 sm:px-1.5 py-0.2 sm:py-0.5 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] text-[9px] sm:text-[10px] text-[var(--text-secondary)] flex-shrink-0">
                {route.shapeTag}
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-xs sm:text-base lg:text-lg font-black tracking-tight text-[var(--text-primary)] uppercase group-hover:opacity-80 transition-opacity line-clamp-1">
            {route.title}
          </h3>

          {/* Author attribution (only links if genuine social profile provided) */}
          <div className="mt-1 sm:mt-1.5 flex items-center gap-1 text-[10px] sm:text-xs font-mono text-[var(--text-muted)] truncate">
            <span className="truncate">
              {t.by} {route.author || t.anonymous}
            </span>
            {socialUrl && route.authorPlatform && route.authorHandle && (
              <>
                <span className="text-[var(--text-subtle)] flex-shrink-0">•</span>
                <a
                  href={socialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors underline decoration-[var(--border-strong)] hover:decoration-[var(--text-primary)] truncate flex-shrink-0"
                  title={t.openProfileTitle(
                    route.authorPlatform === 'tiktok' ? 'TikTok' : 'Instagram'
                  )}
                >
                  <SocialIcon
                    platform={route.authorPlatform}
                    className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[var(--text-secondary)] flex-shrink-0"
                  />
                  <span className="truncate max-w-[65px] sm:max-w-none">{route.authorHandle}</span>
                  <ExternalLink className="w-2 h-2 sm:w-2.5 sm:h-2.5 opacity-60 flex-shrink-0" />
                </a>
              </>
            )}
          </div>

          {/* Technical stats */}
          <div className="flex items-center gap-2 sm:gap-3 mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-[var(--border-subtle)] text-[9px] sm:text-[11px] font-mono text-[var(--text-secondary)]">
            <span className="flex items-center gap-1 flex-shrink-0">
              <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[var(--text-muted)]" />
              +{route.elevationM}M
            </span>
            <span className="text-[var(--text-subtle)]">•</span>
            <span className="uppercase text-[var(--text-muted)] truncate">{route.city}</span>
          </div>
        </div>

        {/* Card Footer: Metrics and action */}
        <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-[var(--border-subtle)] mt-auto">
          {/* Social Proof (Downloads & Monochrome Likes) */}
          <div className="flex items-center gap-2.5 sm:gap-4 text-[10px] sm:text-xs font-mono text-[var(--text-secondary)]">
            <span
              className="flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
              title={t.totalDownloads}
            >
              <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--text-muted)]" />
              <span>{route.downloads}</span>
            </span>

            {/* Like button: Pure monochrome contrast when active */}
            <button
              onClick={(e) => onLike(e, route.id)}
              className="flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors active:scale-110"
              title={t.likeRoute}
            >
              <Heart
                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                  isLiked
                    ? 'fill-[var(--text-primary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-tertiary)]'
                }`}
              />
              <span className={isLiked ? 'text-[var(--text-primary)] font-bold' : ''}>
                {route.likes}
              </span>
            </button>
          </div>

          {/* Action indicator */}
          <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 transition-[transform,color] duration-200 flex items-center gap-0.5 sm:gap-1">
            <span className="hidden xs:inline">{t.view} </span>
            {t.gpx}
          </span>
        </div>
      </div>
    </div>
  );
};
