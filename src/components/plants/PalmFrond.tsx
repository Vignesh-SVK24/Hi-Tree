import React, { useId } from 'react';

export type PlantDepth = 'back' | 'middle' | 'front';

export interface PlantVariantProps {
  variant?: 0 | 1 | 2;
  depth?: PlantDepth;
  className?: string;
  flipX?: boolean;
}

const PALETTE: Record<PlantDepth, { dark: string; mid: string; light: string; rib: string }> = {
  back: {
    dark: '#0b2416',
    mid: '#14432a',
    light: '#1b4d2b',
    rib: '#1b4d2b',
  },
  middle: {
    dark: '#14432a',
    mid: '#2d6634',
    light: '#4f8a3d',
    rib: '#5a4a2f',
  },
  front: {
    dark: '#1b4d2b',
    mid: '#4f8a3d',
    light: '#6fa845',
    rib: '#a8c96a',
  },
};

/**
 * Curved central rib with tapered tropical palm leaflets, upper-left lighting, and 3 seeded variations.
 */
export const PalmFrond: React.FC<PlantVariantProps> = ({
  variant = 0,
  depth = 'front',
  className = '',
  flipX = false,
}) => {
  const uid = useId();
  const colors = PALETTE[depth];

  const configs = [
    { rib: 'M8 18 C82 32, 168 78, 246 154', count: 11, spread: 1 },
    { rib: 'M8 32 C98 22, 182 54, 256 128', count: 12, spread: 0.92 },
    { rib: 'M12 10 C68 58, 138 118, 224 190', count: 10, spread: 1.08 },
  ];
  const cfg = configs[variant % 3];

  const leaflets = Array.from({ length: cfg.count }, (_, idx) => {
    const t = 0.14 + (idx / (cfg.count - 1)) * 0.78;
    const x = 10 + t * 224;
    const y = 20 + t * t * 134;
    const len = (56 - Math.abs(t - 0.45) * 44) * cfg.spread;
    const angle = -24 + t * 48;
    return { x, y, len, angle };
  });

  return (
    <svg
      viewBox="0 0 264 210"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`palm-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colors.light} />
          <stop offset="55%" stopColor={colors.mid} />
          <stop offset="100%" stopColor={colors.dark} />
        </linearGradient>
      </defs>

      {leaflets.map((lf, i) => (
        <g key={i} transform={`translate(${lf.x.toFixed(1)} ${lf.y.toFixed(1)}) rotate(${lf.angle.toFixed(1)})`}>
          {/* Upper leaflet */}
          <path
            d={`M0 0 C${(lf.len * 0.34).toFixed(1)} -14, ${(lf.len * 0.74).toFixed(1)} -12, ${lf.len.toFixed(1)} -2 C${(lf.len * 0.68).toFixed(1)} 3, ${(lf.len * 0.3).toFixed(1)} 4, 0 0 Z`}
            fill={`url(#palm-grad-${uid})`}
          />
          <path
            d={`M2 -1 C${(lf.len * 0.35).toFixed(1)} -11, ${(lf.len * 0.7).toFixed(1)} -10, ${(lf.len * 0.94).toFixed(1)} -2`}
            stroke={depth === 'front' ? '#a8c96a' : colors.light}
            strokeOpacity={depth === 'back' ? 0.2 : 0.45}
            strokeWidth="0.9"
          />
          {/* Lower drooping leaflet */}
          <path
            d={`M0 1 C${(lf.len * 0.22).toFixed(1)} 16, ${(lf.len * 0.56).toFixed(1)} 28, ${(lf.len * 0.86).toFixed(1)} 38 C${(lf.len * 0.48).toFixed(1)} 22, ${(lf.len * 0.22).toFixed(1)} 10, 0 1 Z`}
            fill={colors.dark}
            opacity="0.92"
          />
        </g>
      ))}

      <path d={cfg.rib} stroke={colors.rib} strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
};
