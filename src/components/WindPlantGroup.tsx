import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { PlantDepth } from './plants/PalmFrond';

export type PlantSpecies =
  | 'palm'
  | 'fern'
  | 'broad'
  | 'vine'
  | 'grass'
  | 'bud';

const SPECIES_WIND: Record<
  PlantSpecies,
  { deg: number; minSec: number; maxSec: number; origin: [number, number] }
> = {
  palm: { deg: 4.2, minSec: 5.8, maxSec: 8.2, origin: [4, 10] },
  fern: { deg: 3.6, minSec: 4.5, maxSec: 6.5, origin: [10, 92] },
  broad: { deg: 2.8, minSec: 5.0, maxSec: 7.0, origin: [8, 94] },
  vine: { deg: 5.0, minSec: 5.0, maxSec: 8.5, origin: [48, 0] },
  grass: { deg: 6.2, minSec: 2.8, maxSec: 4.4, origin: [46, 98] },
  bud: { deg: 4.2, minSec: 3.5, maxSec: 5.0, origin: [46, 94] },
};

// Deterministic seeded float in [0, 1)
function seededUnit(seed: number): number {
  const n = Math.sin(seed * 91.3458 + 17.13) * 43758.5453;
  return n - Math.floor(n);
}

export interface WindGroupRegistration {
  el: HTMLDivElement;
  depth: PlantDepth;
  xRatio: number;
  isFront: boolean;
}

interface WindPlantGroupProps {
  species: PlantSpecies;
  depth: PlantDepth;
  seed: number;
  flipX?: boolean;
  xRatio: number;
  growthDelay?: number;
  registerGroup: (id: string, reg: WindGroupRegistration | null) => void;
  children: React.ReactNode;
}

/**
 * Nested transform wrappers so Scroll/Curtain (parent), Pointer Parallax (layer),
 * Growth Entrance, Wind Gust + Pointer Bend + Tap Rustle, and Species Sway
 * never overwrite each other.
 */
export const WindPlantGroup: React.FC<WindPlantGroupProps> = ({
  species,
  depth,
  seed,
  flipX = false,
  xRatio,
  growthDelay = 0.1,
  registerGroup,
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const extraRef = useRef<HTMLDivElement | null>(null);
  const idRef = useRef(`wg-${seed}-${species}`);

  const spec = SPECIES_WIND[species];
  const r1 = seededUnit(seed);
  const r2 = seededUnit(seed + 37);
  const duration = spec.minSec + r1 * (spec.maxSec - spec.minSec);
  const delay = -(r2 * duration);
  const growthDur = 1.2 + seededUnit(seed + 71) * 0.55;

  const originX = flipX ? 100 - spec.origin[0] : spec.origin[0];
  const originY = spec.origin[1];
  const pivot = `${originX}% ${originY}%`;

  useEffect(() => {
    const el = extraRef.current;
    if (!el) return undefined;
    const id = idRef.current;
    registerGroup(id, {
      el,
      depth,
      xRatio,
      isFront: depth === 'front',
    });
    return () => registerGroup(id, null);
  }, [depth, registerGroup, xRatio]);

  const isVine = species === 'vine';

  return (
    <motion.div
      data-sway-group
      style={{ transformOrigin: pivot }}
      initial={
        prefersReducedMotion
          ? false
          : isVine
            ? { scaleY: 0.2, opacity: 0.25 }
            : { scale: 0.85, opacity: 0.2 }
      }
      animate={
        prefersReducedMotion
          ? undefined
          : isVine
            ? { scaleY: 1, opacity: 1 }
            : { scale: 1, opacity: 1 }
      }
      transition={{
        duration: growthDur,
        delay: growthDelay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div
        ref={extraRef}
        className="plant-wind-extra"
        style={{ transformOrigin: pivot }}
      >
        <div
          className="plant-sway"
          style={
            {
              transformOrigin: pivot,
              '--sway-deg': `${spec.deg}deg`,
              animationDuration: `${duration.toFixed(2)}s`,
              animationDelay: `${delay.toFixed(2)}s`,
            } as React.CSSProperties
          }
        >
          {children}
        </div>
      </div>
    </motion.div>
  );
};
