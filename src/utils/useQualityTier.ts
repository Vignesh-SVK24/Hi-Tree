import { useEffect, useState } from 'react';

export type QualityTier = 'high' | 'balanced' | 'low';

/**
 * Determines initial rendering quality ('high' | 'balanced' | 'low') from device hints
 * and performs a single one-way adaptive downgrade check if early frame rate stays poor
 * (never oscillates or switches repeatedly).
 */
export function useQualityTier(reducedMotion: boolean, active: boolean): QualityTier {
  const [tier, setTier] = useState<QualityTier>(() => {
    if (reducedMotion) return 'low';
    if (typeof navigator === 'undefined') return 'high';
    const cores = navigator.hardwareConcurrency ?? 8;
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8;
    if (cores <= 2 || mem <= 2) return 'low';
    if (cores <= 4 || mem <= 4) return 'balanced';
    return 'high';
  });

  useEffect(() => {
    if (reducedMotion) {
      setTier('low');
      return undefined;
    }
    if (!active || tier === 'low') return undefined;

    let rafId = 0;
    let frames = 0;
    let start = 0;
    let settled = false;

    const sample = (now: number) => {
      if (settled) return;
      if (document.hidden) {
        start = now;
        frames = 0;
        rafId = window.requestAnimationFrame(sample);
        return;
      }

      if (start === 0) start = now;
      frames += 1;
      const elapsed = now - start;

      // Evaluate once after ~2.4s window, then stop monitoring permanently
      if (elapsed >= 2400) {
        settled = true;
        const fps = (frames * 1000) / elapsed;
        if (fps < 24) {
          setTier('low');
        } else if (fps < 32) {
          setTier((prev) => (prev === 'high' ? 'balanced' : prev));
        }
        return;
      }

      rafId = window.requestAnimationFrame(sample);
    };

    rafId = window.requestAnimationFrame(sample);
    return () => {
      settled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [active, reducedMotion, tier]);

  return tier;
}
