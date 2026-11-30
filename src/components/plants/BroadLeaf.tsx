import React, { useId } from 'react';
import type { PlantVariantProps } from './PalmFrond';

const BROAD_PALETTE = {
  back: { dark: '#0b2416', mid: '#14432a', light: '#1b4d2b', vein: '#1b4d2b' },
  middle: { dark: '#14432a', mid: '#2f6b36', light: '#4f8a3d', vein: '#7a9a4a' },
  front: { dark: '#1b4d2b', mid: '#4f8a3d', light: '#6fa845', vein: '#a8c96a' },
};

/**
 * Tropical broad leaf with midrib, angled side veins, natural edge splits, and upper-left highlight.
 */
export const BroadLeaf: React.FC<PlantVariantProps> = ({
  variant = 0,
  depth = 'middle',
  className = '',
  flipX = false,
}) => {
  const uid = useId();
  const c = BROAD_PALETTE[depth];

  // 3 organic silhouettes with natural edge notches/splits
  const shapes = [
    {
      blade:
        'M20 166 C26 112, 46 64, 96 22 C132 32, 160 66, 166 102 L142 108 L164 118 C154 146, 118 168, 72 172 L58 158 L46 172 C34 172, 26 170, 20 166 Z',
      midrib: 'M14 176 C44 132, 72 80, 96 24',
      highlight: 'M24 158 C34 108, 54 66, 95 24',
    },
    {
      blade:
        'M26 168 C18 118, 36 68, 84 18 C126 18, 164 48, 174 90 L146 98 L170 112 C164 144, 128 166, 78 172 L26 168 Z',
      midrib: 'M18 176 C42 132, 64 78, 84 20',
      highlight: 'M26 152 C28 106, 46 66, 84 20',
    },
    {
      blade:
        'M18 164 C32 108, 60 56, 110 20 C142 36, 162 72, 158 114 L132 118 L150 132 C136 154, 98 172, 52 170 L18 164 Z',
      midrib: 'M12 176 C46 130, 82 78, 110 22',
      highlight: 'M24 152 C42 104, 68 62, 108 22',
    },
  ];

  const s = shapes[variant % 3];

  return (
    <svg
      viewBox="0 0 188 188"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`broad-grad-${uid}`} x1="8%" y1="6%" x2="92%" y2="94%">
          <stop offset="0%" stopColor={c.light} />
          <stop offset="52%" stopColor={c.mid} />
          <stop offset="100%" stopColor={c.dark} />
        </linearGradient>
      </defs>

      <path d={s.blade} fill={`url(#broad-grad-${uid})`} />

      {/* Upper-left sunlit edge highlight */}
      <path
        d={s.highlight}
        stroke={depth === 'front' ? '#a8c96a' : c.light}
        strokeOpacity={depth === 'back' ? 0.2 : 0.5}
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Midrib and angled lateral veins */}
      <path d={s.midrib} stroke="#5a4a2f" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M52 126 C72 116, 94 114, 118 118 M64 102 C86 92, 110 90, 134 94 M78 76 C98 68, 118 68, 138 74 M48 122 C44 102, 46 84, 54 68 M66 98 C64 78, 68 62, 76 48"
        stroke={c.vein}
        strokeOpacity={depth === 'back' ? 0.25 : 0.55}
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
};
