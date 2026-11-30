import React, { useId } from 'react';
import type { PlantVariantProps } from './PalmFrond';

const VINE_PALETTE = {
  back: { dark: '#0b2416', light: '#1b4d2b', stem: '#1b4d2b' },
  middle: { dark: '#14432a', light: '#4f8a3d', stem: '#5a4a2f' },
  front: { dark: '#1b4d2b', light: '#6fa845', stem: '#5a4a2f' },
};

/**
 * Thin curved hanging vine with alternating leaves, varied lengths, and upper-left light edge.
 */
export const HangingVine: React.FC<PlantVariantProps> = ({
  variant = 0,
  depth = 'middle',
  className = '',
}) => {
  const uid = useId();
  const c = VINE_PALETTE[depth];

  const stems = [
    {
      path: 'M32 0 C22 46, 44 92, 30 148 C22 178, 34 206, 26 232',
      leaves: [
        { x: 26, y: 34, rot: -38, s: 0.9 },
        { x: 34, y: 68, rot: 42, s: 1 },
        { x: 38, y: 108, rot: -34, s: 0.95 },
        { x: 31, y: 146, rot: 36, s: 0.85 },
        { x: 27, y: 188, rot: -32, s: 0.8 },
        { x: 27, y: 222, rot: 22, s: 0.65 },
      ],
    },
    {
      path: 'M30 0 C40 40, 18 82, 34 128 C44 156, 24 184, 32 204',
      leaves: [
        { x: 34, y: 28, rot: 34, s: 0.85 },
        { x: 26, y: 64, rot: -42, s: 0.95 },
        { x: 27, y: 102, rot: 38, s: 0.9 },
        { x: 36, y: 144, rot: -36, s: 0.8 },
        { x: 30, y: 184, rot: 28, s: 0.7 },
      ],
    },
    {
      path: 'M32 0 C20 34, 38 72, 24 114 C16 142, 30 162, 24 178',
      leaves: [
        { x: 26, y: 30, rot: -40, s: 0.85 },
        { x: 31, y: 62, rot: 36, s: 0.9 },
        { x: 26, y: 98, rot: -34, s: 0.8 },
        { x: 23, y: 138, rot: 32, s: 0.72 },
        { x: 24, y: 170, rot: -20, s: 0.62 },
      ],
    },
  ];

  const cfg = stems[variant % 3];

  return (
    <svg viewBox="0 0 68 242" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`vine-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c.light} />
          <stop offset="100%" stopColor={c.dark} />
        </linearGradient>
      </defs>

      <path d={cfg.path} stroke={c.stem} strokeWidth="2" strokeLinecap="round" />

      {cfg.leaves.map((lf, idx) => (
        <g key={idx} transform={`translate(${lf.x} ${lf.y}) rotate(${lf.rot}) scale(${lf.s})`}>
          <path
            d="M0 0 C-10 -6, -16 -18, -4 -26 C8 -18, 10 -6, 0 0 Z"
            fill={`url(#vine-grad-${uid})`}
          />
          <path d="M0 -2 L-3 -22" stroke="#a8c96a" strokeOpacity={depth === 'back' ? 0.15 : 0.42} strokeWidth="0.9" />
        </g>
      ))}
    </svg>
  );
};
