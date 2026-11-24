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

interface RouteDetailModalProps {
  route: Route | null;
  onClose: () => void;
  onDownload: (routeId: string) => void;
  onLike: (e: React.MouseEvent, routeId: string) => void;
  isLiked?: boolean;
  isAdmin?: boolean;
  onDelete?: (routeId: string) => void;
  onEdit?: (route: Route) => void;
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
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [isCopied, setIsCopied] = useState(false);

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

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        subdomains: ['a', 'b', 'c'],
      }
    ).addTo(map);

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
    L.marker(latLngs[0], { icon: startIcon }).addTo(map).bindPopup('START POINT');

    const finishIcon = L.divIcon({
      className: 'custom-finish-marker',
      html: `<div style="background-color: #09090b; width: 14px; height: 14px; border-radius: 50%; border: 2.5px solid #ffffff; box-shadow: 0 0 6px rgba(0,0,0,0.5);"></div>`,
      iconSize: [14, 14],
    });
    L.marker(latLngs[latLngs.length - 1], { icon: finishIcon })
      .addTo(map)
      .bindPopup('FINISH POINT');

    map.fitBounds(polyline.getBounds(), { padding: [40, 40] });
    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [route]);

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
      colors: ['#ffffff', '#a1a1aa', '#52525b'],
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: route.title,
        text: `Check out this running route: ${route.title} (${route.distanceKm}KM) in ${route.province}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0c0c0f] border border-[#27272a] shadow-2xl my-auto overflow-hidden">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-[#1f1f23] flex items-center justify-between bg-[#08080a]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-white" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-300">
              {route.province} // {route.city}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Map */}
          <div className="lg:col-span-7 h-72 sm:h-96 lg:h-auto min-h-[340px] relative bg-zinc-900">
            <div ref={mapContainerRef} className="w-full h-full" />
            <div className="absolute bottom-3 left-3 z-[400] bg-black/80 backdrop-blur-sm border border-zinc-800 px-3 py-1.5 text-[10px] font-mono text-zinc-400">
              OPENSTREETMAP // SATELLITE ROAD VIEW
            </div>
          </div>

          {/* Details & Actions Panel */}
          <div className="lg:col-span-5 p-6 flex flex-col justify-between bg-[#0c0c0f] border-t lg:border-t-0 lg:border-l border-[#1f1f23]">
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-2xl font-black uppercase text-white tracking-tight">
                  {route.title}
                </h2>

                {/* Author with direct link to Instagram or TikTok if provided */}
                <div className="flex items-center gap-2 mt-2 text-xs font-mono">
                  <span className="text-zinc-500">Curated by</span>
                  <span className="text-white font-bold">{route.author || 'Anonymous Athlete'}</span>
                  {socialUrl && route.authorPlatform && route.authorHandle && (
                    <>
                      <span className="text-zinc-700">•</span>
                      <a
                        href={socialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors"
                      >
                        <SocialIcon platform={route.authorPlatform} className="w-3 h-3 text-zinc-300" />
                        <span>{route.authorHandle}</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </a>
                    </>
                  )}
                </div>
              </div>

              {/* Metric grid */}
              <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#1f1f23] text-center font-mono">
                <div className="bg-[#121216] p-2.5 border border-[#1f1f23]">
                  <div className="text-[10px] uppercase text-zinc-500">DISTANCE</div>
                  <div className="text-lg font-black text-white">{route.distanceKm} KM</div>
                </div>
                <div className="bg-[#121216] p-2.5 border border-[#1f1f23]">
                  <div className="text-[10px] uppercase text-zinc-500">ELEVATION</div>
                  <div className="text-lg font-black text-white">+{route.elevationM} M</div>
                </div>
                <div className="bg-[#121216] p-2.5 border border-[#1f1f23]">
                  <div className="text-[10px] uppercase text-zinc-500">PACE TIME</div>
                  <div className="text-xs font-bold text-white mt-1">{route.estimatedTime}</div>
                </div>
              </div>

              {/* Description */}
              <div className="text-xs text-zinc-400 leading-relaxed">
                <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1">
                  ROUTE DETAILS & TIPS
                </div>
                {route.description}
              </div>

              <div className="text-[11px] font-mono text-zinc-500 flex items-center gap-2">
                <span className="text-zinc-600">SURFACE:</span>
                <span className="text-zinc-300">{route.surface}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2.5 mt-6 pt-5 border-t border-[#1f1f23]">
              {/* Primary Download button */}
              <button
                onClick={handleTriggerDownload}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-white text-black font-mono font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 active:scale-98 transition-all"
              >
                <Download className="w-4 h-4 stroke-[2.5]" />
                <span>Download GPX File ({route.downloads} downloads)</span>
              </button>

              <div className="flex items-center gap-2">
                {/* Monochrome Like button */}
                <button
                  onClick={(e) => onLike(e, route.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 border text-xs font-mono uppercase tracking-wider transition-colors ${
                    isLiked
                      ? 'border-white bg-zinc-900 text-white font-bold'
                      : 'border-zinc-800 bg-[#121216] text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isLiked ? 'fill-white text-white' : 'text-zinc-400'
                    }`}
                  />
                  <span>{isLiked ? 'Favorited' : 'Like'} ({route.likes})</span>
                </button>

                {/* Share button */}
                <button
                  onClick={handleShare}
                  className="px-4 py-2.5 border border-zinc-800 bg-[#121216] text-zinc-300 hover:text-white hover:border-zinc-600 transition-colors flex items-center gap-1.5"
                  title="Share Route"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-4 h-4 text-white" />
                      <span className="text-[10px] font-mono font-bold text-white uppercase">COPIED</span>
                    </>
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                </button>

                {/* Admin Edit button */}
                {isAdmin && onEdit && (
                  <button
                    onClick={() => onEdit(route)}
                    className="px-3.5 py-2.5 border border-zinc-700 bg-[#121216] text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-mono tracking-wider uppercase font-bold"
                    title="Edit Route Details (Admin Only)"
                  >
                    <Pencil className="w-3.5 h-3.5 text-zinc-400" />
                    <span>EDIT</span>
                  </button>
                )}

                {/* Admin Delete button */}
                {isAdmin && onDelete && (
                  <button
                    onClick={() => {
                      if (window.confirm(`[ADMIN] Are you sure you want to delete "${route.title}"?`)) {
                        onDelete(route.id);
                        onClose();
                      }
                    }}
                    className="px-3.5 py-2.5 border border-zinc-700 bg-[#121216] text-white hover:bg-white hover:text-black transition-colors flex items-center gap-1.5 text-xs font-mono tracking-wider uppercase font-bold"
                    title="Delete Route (Admin Only)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>DELETE</span>
                  </button>
                )}
              </div>

              {/* 3 Step watch sync guide */}
              <div className="mt-3 p-3 bg-[#08080a] border border-[#1b1b1e] text-[10px] font-mono text-zinc-400 flex flex-col gap-1">
                <span className="text-zinc-300 font-bold uppercase flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                  HOW TO SYNC TO GARMIN / COROS:
                </span>
                <span>1. Download the .gpx file to your phone/PC.</span>
                <span>2. Open Garmin Connect / Coros App → Courses → Import GPX.</span>
                <span>3. Click "Send to Device" and start your GPS run!</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
