import React, { useMemo } from 'react';
import { coordinatesToSvgPath } from '../utils/gpxParser';

interface RouteVectorPreviewProps {
  coordinates: [number, number][];
  className?: string;
}

export const RouteVectorPreview: React.FC<RouteVectorPreviewProps> = ({
  coordinates,
  className = '',
}) => {
  const width = 360;
  const height = 220;

  const pathString = useMemo(() => {
    return coordinatesToSvgPath(coordinates, width, height, 28);
  }, [coordinates]);

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#0a0a0c] flex items-center justify-center border-b border-[#1f1f23] ${className}`}
    >
      {/* Subtle athletic coordinate grid lines */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full p-2 drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Glow halo */}
        <path
          d={pathString}
          fill="none"
          stroke="#71717a"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="opacity-20"
        />
        {/* Primary sharp route line */}
        <path
          d={pathString}
          fill="none"
          stroke="#f4f4f5"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Minimalist athletic tag */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shadow-[0_0_6px_rgba(255,255,255,0.8)]" />
        <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">
          GPS TRACK
        </span>
      </div>
    </div>
  );
};
