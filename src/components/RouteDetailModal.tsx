import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Heart,
  Share2,
  X,
  ExternalLink,
  CheckCircle2,
  Trash2,
  Check,
  Pencil,
} from 'lucide-react';
import L from 'leaflet';
import confetti from 'canvas-confetti';
import type { Route } from '../types/route';
import { getSocialUrl } from '../types/route';
import { generateGpxXml } from '../utils/gpxParser';
import { SocialIcon } from './SocialIcon';
import { useModalDismiss } from '../hooks/useModalDismiss';
import type { TranslationCopy } from '../i18n/translations';

interface RouteDetailModalProps {
  route: Route | null;
  onClose: () => void;
  onDownload: (routeId: string) => void;
  onLike: (e: React.MouseEvent, routeId: string) => void;
  isLiked?: boolean;
  isAdmin?: boolean;
  onDelete?: (routeId: string) => void;
  onEdit?: (route: Route) => void;
  t: TranslationCopy['routeDetail'];
  deleteConfirm: (title: string) => string;
}

export const RouteDetailModal: React.FC<RouteDetailModalProps> = ({
  route,
  onClose,
  onDownload,
  onLike,
  isLiked = false,
  isAdmin = false,
  onDelete,
  onEdit,
  t,
  deleteConfirm,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  useModalDismiss(Boolean(route), onClose);

  useEffect(() => {
    if (!route || !mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const firstCoord = route.coordinates[0];
    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: false,
    }).setView([firstCoord[0], firstCoord[1]], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: ['a', 'b', 'c'],
    }).addTo(map);

    const latLngs = route.coordinates.map((c) => [c[0], c[1]] as [number, number]);
    const polyline = L.polyline(latLngs, {
      color: '#09090b',
      weight: 4.5,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    // High contrast start/finish markers
    const startIcon = L.divIcon({
      className: 'custom-start-marker',
      html: `<div style="background-color: #10b981; width: 14px; height: 14px; border-radius: 50%; border: 2.5px solid #ffffff; box-shadow: 0 0 6px rgba(0,0,0,0.5);"></div>`,
      iconSize: [14, 14],
    });
    L.marker(latLngs[0], { icon: startIcon }).addTo(map).bindPopup(t.startPoint);

    const finishIcon = L.divIcon({
      className: 'custom-finish-marker',
      html: `<div style="background-color: #09090b; width: 14px; height: 14px; border-radius: 50%; border: 2.5px solid #ffffff; box-shadow: 0 0 6px rgba(0,0,0,0.5);"></div>`,
      iconSize: [14, 14],
    });
    L.marker(latLngs[latLngs.length - 1], { icon: finishIcon })
      .addTo(map)
      .bindPopup(t.finishPoint);

    map.fitBounds(polyline.getBounds(), { padding: [40, 40] });
    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [route, t.startPoint, t.finishPoint]);

  if (!route) return null;

  const socialUrl = getSocialUrl(route.authorPlatform, route.authorHandle);

  const handleTriggerDownload = () => {
    onDownload(route.id);

    const gpxContent = generateGpxXml(route.title, route.coordinates);
    const blob = new Blob([gpxContent], { type: 'application/gpx+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${route.title.toLowerCase().replace(/\s+/g, '_')}.gpx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#10b981', '#71717a', '#18181b', '#f4f4f5'],
    });
  };

  const handleShare = () => {
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set('route', route.id);
    const shareHref = shareUrl.toString();

    if (navigator.share) {
      navigator
        .share({
          title: route.title,
          text: t.shareText(route.title, route.distanceKm, route.province),
          url: shareHref,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(shareHref);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="anim-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[var(--bg-overlay)] backdrop-blur-md overflow-y-auto"
    >
      <div className="anim-modal-panel relative w-full max-w-4xl bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-2xl my-auto overflow-hidden">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-[var(--border-primary)] flex items-center justify-between bg-[var(--bg-surface-alt)]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[var(--text-primary)]" />
            <span className="text-xs font-mono uppercase tracking-widest text-[var(--text-tertiary)]">
              {route.province} // {route.city}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-pill)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Map */}
          <div className="lg:col-span-7 h-72 sm:h-96 lg:h-auto min-h-[340px] relative bg-[var(--bg-preview)]">
            <div ref={mapContainerRef} className="w-full h-full" />
            <div className="absolute bottom-3 left-3 z-[400] bg-[var(--bg-badge)] backdrop-blur-sm border border-[var(--border-strong)] px-3 py-1.5 text-[10px] font-mono text-[var(--text-secondary)]">
              {t.mapLabel}
            </div>
          </div>

          {/* Details & Actions Panel */}
          <div className="lg:col-span-5 p-6 flex flex-col justify-between bg-[var(--bg-surface)] border-t lg:border-t-0 lg:border-l border-[var(--border-primary)]">
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-2xl font-black uppercase text-[var(--text-primary)] tracking-tight">
                  {route.title}
                </h2>

                {/* Author with direct link to Instagram or TikTok if provided */}
                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs font-mono">
                  <span className="text-[var(--text-muted)]">{t.curatedBy}</span>
                  <span className="text-[var(--text-primary)] font-bold">
                    {route.author || t.anonymousAthlete}
                  </span>
                  {socialUrl && route.authorPlatform && route.authorHandle && (
                    <>
                      <span className="text-[var(--text-subtle)]">•</span>
                      <a
                        href={socialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[var(--bg-surface-muted)] border border-[var(--border-strong)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors"
                      >
                        <SocialIcon
                          platform={route.authorPlatform}
                          className="w-3 h-3 text-[var(--text-tertiary)]"
                        />
                        <span>{route.authorHandle}</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </a>
                    </>
                  )}
                </div>
              </div>

              {/* Metric grid */}
              <div className="grid grid-cols-3 gap-2 py-3 border-y border-[var(--border-primary)] text-center font-mono">
                <div className="bg-[var(--bg-surface-muted)] p-2.5 border border-[var(--border-primary)]">
                  <div className="text-[10px] uppercase text-[var(--text-muted)]">{t.distance}</div>
                  <div className="text-lg font-black text-[var(--text-primary)]">
                    {route.distanceKm} KM
                  </div>
                </div>
                <div className="bg-[var(--bg-surface-muted)] p-2.5 border border-[var(--border-primary)]">
                  <div className="text-[10px] uppercase text-[var(--text-muted)]">{t.elevation}</div>
                  <div className="text-lg font-black text-[var(--text-primary)]">
                    +{route.elevationM} M
                  </div>
                </div>
                <div className="bg-[var(--bg-surface-muted)] p-2.5 border border-[var(--border-primary)]">
                  <div className="text-[10px] uppercase text-[var(--text-muted)]">{t.paceTime}</div>
                  <div className="text-xs font-bold text-[var(--text-primary)] mt-1">
                    {route.estimatedTime}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                <div className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-widest mb-1">
                  {t.detailsTitle}
                </div>
                {route.description}
              </div>

              <div className="text-[11px] font-mono text-[var(--text-muted)] flex items-center gap-2">
                <span className="text-[var(--text-subtle)]">{t.surface}</span>
                <span className="text-[var(--text-tertiary)]">{route.surface}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2.5 mt-6 pt-5 border-t border-[var(--border-primary)]">
              {/* Primary Download button */}
              <button
                onClick={handleTriggerDownload}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[var(--btn-primary-hover)] active:scale-98 transition-all"
              >
                <Download className="w-4 h-4 stroke-[2.5]" />
                <span>{t.downloadButton(route.downloads)}</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {/* Monochrome Like button */}
                <button
                  onClick={(e) => onLike(e, route.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 border text-xs font-mono uppercase tracking-wider transition-colors ${
                    isLiked
                      ? 'border-[var(--text-primary)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] font-bold'
                      : 'border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-tertiary)] hover:border-[var(--border-hover)]'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isLiked
                        ? 'fill-[var(--text-primary)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  />
                  <span>
                    {isLiked ? t.favorited : t.like} ({route.likes})
                  </span>
                </button>

                {/* Share button */}
                <button
                  onClick={handleShare}
                  className="px-4 py-2.5 border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors flex items-center gap-1.5"
                  title={t.shareTitle}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-4 h-4 text-[var(--text-primary)]" />
                      <span className="text-[10px] font-mono font-bold text-[var(--text-primary)] uppercase">
                        {t.copied}
                      </span>
                    </>
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                </button>

                {/* Admin Edit button */}
                {isAdmin && onEdit && (
                  <button
                    onClick={() => onEdit(route)}
                    className="px-3.5 py-2.5 border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-tertiary)] hover:bg-[var(--bg-pill)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5 text-xs font-mono tracking-wider uppercase font-bold"
                    title={t.editTitle}
                  >
                    <Pencil className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    <span>{t.edit}</span>
                  </button>
                )}

                {/* Admin Delete button */}
                {isAdmin && onDelete && (
                  <button
                    onClick={() => {
                      if (window.confirm(deleteConfirm(route.title))) {
                        onDelete(route.id);
                        onClose();
                      }
                    }}
                    className="px-3.5 py-2.5 border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:bg-[var(--btn-primary-bg)] hover:text-[var(--btn-primary-text)] transition-colors flex items-center gap-1.5 text-xs font-mono tracking-wider uppercase font-bold"
                    title={t.deleteTitle}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.delete}</span>
                  </button>
                )}
              </div>

              {/* 3 Step watch sync guide */}
              <div className="mt-3 p-3 bg-[var(--bg-surface-alt)] border border-[var(--border-primary)] text-[10px] font-mono text-[var(--text-secondary)] flex flex-col gap-1">
                <span className="text-[var(--text-tertiary)] font-bold uppercase flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-[var(--text-primary)]" />
                  {t.syncTitle}
                </span>
                <span>{t.syncStep1}</span>
                <span>{t.syncStep2}</span>
                <span>{t.syncStep3}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
