import React, { useId } from 'react';
import type { PlantVariantProps } from './PalmFrond';

const FERN_COLORS = {
  back: { dark: '#0b2416', light: '#1b4d2b', stem: '#1b4d2b' },
  middle: { dark: '#14432a', light: '#4f8a3d', stem: '#5a4a2f' },
  front: { dark: '#1b4d2b', light: '#6fa845', stem: '#5a4a2f' },
};

/**
 * Arching pinnate fern frond whose leaflets taper gracefully toward the tip.
 */
export const Fern: React.FC<PlantVariantProps> = ({
  variant = 0,
  depth = 'middle',
  className = '',
  flipX = false,
}) => {
  const uid = useId();
  const c = FERN_COLORS[depth];

  const archCurve =
    variant === 0
      ? { endX: 112, endY: 16, cx: 48, cy: 62 }
      : variant === 1
        ? { endX: 126, endY: 28, cx: 56, cy: 74 }
        : { endX: 98, endY: 12, cx: 38, cy: 68 };

  const pairs = Array.from({ length: 10 }, (_, idx) => {
    const t = 0.14 + (idx / 9) * 0.8;
    const inv = 1 - t;
    const x = inv * inv * 14 + 2 * inv * t * archCurve.cx + t * t * archCurve.endX;
    const y = inv * inv * 136 + 2 * inv * t * archCurve.cy + t * t * archCurve.endY;
    const w = (1 - t * 0.72) * 26;
    const h = (1 - t * 0.65) * 8;
    return { x, y, w, h, t };
  });

  return (
    <svg
      viewBox="0 0 144 148"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`fern-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c.light} />
          <stop offset="100%" stopColor={c.dark} />
        </linearGradient>
      </defs>

      {pairs.map((p, idx) => (
        <g key={idx} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(-36 + p.t * 24).toFixed(1)})`}>
          <path
            d={`M0 0 C${(p.w * 0.35).toFixed(1)} ${(-p.h).toFixed(1)}, ${(p.w * 0.8).toFixed(1)} ${(-p.h * 0.5).toFixed(1)}, ${p.w.toFixed(1)} 0 C${(p.w * 0.7).toFixed(1)} ${(p.h * 0.4).toFixed(1)}, ${(p.w * 0.3).toFixed(1)} ${(p.h * 0.35).toFixed(1)}, 0 0 Z`}
            fill={`url(#fern-grad-${uid})`}
          />
          <path
            d={`M0 0 C${(-p.w * 0.3).toFixed(1)} ${(p.h * 0.9).toFixed(1)}, ${(-p.w * 0.75).toFixed(1)} ${(p.h * 0.45).toFixed(1)}, ${(-p.w * 0.92).toFixed(1)} ${(p.h * 0.1).toFixed(1)} C${(-p.w * 0.6).toFixed(1)} ${(-p.h * 0.25).toFixed(1)}, ${(-p.w * 0.25).toFixed(1)} ${(-p.h * 0.2).toFixed(1)}, 0 0 Z`}
            fill={c.dark}
            opacity="0.92"
          />
        </g>
      ))}

      <path
        d={`M14 136 Q${archCurve.cx} ${archCurve.cy} ${archCurve.endX} ${archCurve.endY}`}
        stroke={c.stem}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
};
