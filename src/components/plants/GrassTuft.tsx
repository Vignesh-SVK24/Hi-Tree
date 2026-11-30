import React, { useId } from 'react';
import type { PlantVariantProps } from './PalmFrond';

const GRASS_PALETTE = {
  back: { dark: '#0b2416', light: '#1b4d2b' },
  middle: { dark: '#14432a', light: '#4f8a3d' },
  front: { dark: '#1b4d2b', light: '#7a9a4a', tip: '#a8c96a' },
};

/**
 * Natural tuft of slender grass blades at varied heights and gentle curves.
 */
export const GrassTuft: React.FC<PlantVariantProps> = ({
  variant = 0,
  depth = 'front',
  className = '',
  flipX = false,
}) => {
  const uid = useId();
  const c = GRASS_PALETTE[depth];

  const bladeSets = [
    [
      'M34 118 C28 84, 18 52, 6 24 C18 48, 30 80, 40 118 Z',
      'M42 118 C40 74, 34 38, 28 8 C38 38, 46 74, 48 118 Z',
      'M50 118 C56 76, 66 44, 78 16 C70 46, 62 78, 56 118 Z',
      'M58 118 C68 88, 82 64, 98 44 C86 68, 72 92, 62 118 Z',
      'M28 118 C20 94, 12 76, 2 60 C14 78, 24 96, 32 118 Z',
    ],
    [
      'M26 118 C20 82, 14 48, 12 16 C20 48, 28 82, 32 118 Z',
      'M36 118 C40 78, 48 44, 58 12 C52 46, 46 80, 42 118 Z',
      'M46 118 C54 84, 68 58, 84 36 C72 62, 60 88, 52 118 Z',
      'M22 118 C14 96, 8 78, 4 56 C12 78, 18 96, 26 118 Z',
    ],
    [
      'M30 118 C24 88, 14 58, 4 32 C16 56, 28 86, 36 118 Z',
      'M40 118 C42 78, 44 40, 48 10 C50 42, 48 80, 46 118 Z',
      'M50 118 C58 84, 70 52, 86 24 C74 54, 62 86, 56 118 Z',
      'M58 118 C72 92, 86 74, 102 58 C88 76, 74 96, 62 118 Z',
    ],
  ];

  const blades = bladeSets[variant % 3];

  return (
    <svg
      viewBox="0 0 108 120"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`grass-grad-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={depth === 'front' ? '#a8c96a' : c.light} />
          <stop offset="45%" stopColor={c.light} />
          <stop offset="100%" stopColor={c.dark} />
        </linearGradient>
      </defs>

      {blades.map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill={idx % 2 === 0 ? `url(#grass-grad-${uid})` : c.dark}
          opacity={idx % 2 === 0 ? 1 : 0.9}
        />
      ))}
    </svg>
  );
};
