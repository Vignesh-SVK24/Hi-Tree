import React, { useId } from 'react';
import type { PlantVariantProps } from './PalmFrond';

/**
 * Small warm cream and sunlight gold botanical buds used sparingly around the stone base.
 */
export const BudCluster: React.FC<PlantVariantProps> = ({
  variant = 0,
  className = '',
  flipX = false,
}) => {
  const uid = useId();
  const stems =
    variant === 0
      ? [
          { d: 'M24 58 C22 40, 18 26, 14 14', bx: 14, by: 13, r: 4.2, gold: true },
          { d: 'M26 58 C30 42, 34 30, 40 18', bx: 40, by: 17, r: 3.5, gold: false },
          { d: 'M25 58 C25 46, 26 36, 26 26', bx: 26, by: 25, r: 3.2, gold: true },
        ]
      : [
          { d: 'M24 58 C18 44, 14 32, 10 20', bx: 10, by: 19, r: 3.8, gold: false },
          { d: 'M26 58 C32 40, 36 26, 34 12', bx: 34, by: 11, r: 4.4, gold: true },
        ];

  return (
    <svg
      viewBox="0 0 54 62"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`bud-gold-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#f5f0df" />
          <stop offset="65%" stopColor="#e3b866" />
          <stop offset="100%" stopColor="#7a9a4a" />
        </radialGradient>
        <radialGradient id={`bud-cream-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#f5f0df" />
          <stop offset="70%" stopColor="#cfebd3" />
          <stop offset="100%" stopColor="#4f8a3d" />
        </radialGradient>
      </defs>

      {stems.map((s, idx) => (
        <g key={idx}>
          <path d={s.d} stroke="#5a4a2f" strokeWidth="1.6" strokeLinecap="round" />
          <ellipse
            cx={s.bx}
            cy={s.by}
            rx={s.r}
            ry={s.r * 1.28}
            fill={s.gold ? `url(#bud-gold-${uid})` : `url(#bud-cream-${uid})`}
          />
        </g>
      ))}
    </svg>
  );
};
