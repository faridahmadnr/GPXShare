import React, { useMemo } from 'react';
import { coordinatesToSvgPath } from '../utils/gpxParser';

interface RouteVectorPreviewProps {
  coordinates: [number, number][];
  className?: string;
  label?: string;
}

export const RouteVectorPreview: React.FC<RouteVectorPreviewProps> = ({
  coordinates,
  className = '',
  label = 'GPS TRACK',
}) => {
  const width = 360;
  const height = 220;

  const pathString = useMemo(() => {
    return coordinatesToSvgPath(coordinates, width, height, 28);
  }, [coordinates]);

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[var(--bg-preview)] flex items-center justify-center border-b border-[var(--border-primary)] ${className}`}
    >
      {/* Subtle athletic coordinate grid lines */}
      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--vector-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--vector-grid) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full p-2 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        style={{ filter: 'drop-shadow(0 0 10px var(--vector-shadow))' }}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Glow halo */}
        <path
          d={pathString}
          pathLength={1}
          fill="none"
          stroke="var(--vector-halo)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="anim-gpx-path opacity-25"
        />
        {/* Primary sharp route line */}
        <path
          d={pathString}
          pathLength={1}
          fill="none"
          stroke="var(--vector-stroke)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="anim-gpx-path"
        />
      </svg>

      {/* Minimalist athletic tag */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)] animate-pulse" />
        <span className="text-[10px] font-mono tracking-widest text-[var(--text-muted)] uppercase">
          {label}
        </span>
      </div>
    </div>
  );
};
