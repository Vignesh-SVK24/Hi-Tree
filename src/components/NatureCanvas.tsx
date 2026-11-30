import React, { useEffect, useRef } from 'react';

import type { QualityTier } from '../utils/useQualityTier';

interface NatureCanvasProps {
  activeScene: 1 | 2 | 3 | 4;
  reducedMotion: boolean;
  isMobile: boolean;
  qualityTier: QualityTier;
}

interface PollenParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  gold: boolean;
  alpha: number;
}

interface Firefly {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase1: number;
  phase2: number;
}

function seeded(i: number): number {
  const n = Math.sin(i * 127.1 + 31.7) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Single shared canvas for:
 * - Pollen particles: 35 desktop / 15 mobile (1-3px cream & gold drifting upward, Intro 1 & 2)
 * - Fireflies: 8 desktop / 4 mobile (Intro 1 only, soft irregular glow, no rapid flashing)
 * Pixel ratio capped at 2; pauses automatically on Scene 3, hidden tab, or reduced motion.
 */
export const NatureCanvas: React.FC<NatureCanvasProps> = ({
  activeScene,
  reducedMotion,
  isMobile,
  qualityTier,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef(activeScene);
  sceneRef.current = activeScene;

  useEffect(() => {
    if (reducedMotion || qualityTier === 'low') return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const basePollen = isMobile ? 15 : 35;
    const baseFireflies = isMobile ? 4 : 8;
    const pollenCount =
      qualityTier === 'balanced' ? Math.max(6, Math.round(basePollen * 0.5)) : basePollen;
    const fireflyCount =
      qualityTier === 'balanced' ? Math.max(2, Math.round(baseFireflies * 0.5)) : baseFireflies;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const pollen: PollenParticle[] = Array.from({ length: pollenCount }, (_, i) => ({
      x: seeded(i * 3 + 1) * width,
      y: seeded(i * 3 + 2) * height,
      r: 1.3 + seeded(i * 3 + 3) * 2.1,
      vy: -(9 + seeded(i * 5 + 4) * 14),
      vx: (seeded(i * 5 + 5) - 0.5) * 8,
      phase: seeded(i * 7 + 6) * Math.PI * 2,
      gold: i % 3 === 0,
      alpha: 0.36 + seeded(i * 7 + 7) * 0.42,
    }));

    const fireflies: Firefly[] = Array.from({ length: fireflyCount }, (_, i) => {
      // Bias fireflies toward outer edges and lower forest floor away from center text
      const side = i % 2 === 0 ? seeded(i + 80) * 0.28 : 0.72 + seeded(i + 90) * 0.26;
      return {
        x: side * width,
        y: (0.2 + seeded(i + 100) * 0.68) * height,
        r: 2 + seeded(i + 110) * 1.6,
        vx: (seeded(i + 120) - 0.5) * 14,
        vy: (seeded(i + 130) - 0.5) * 10,
        phase1: seeded(i + 140) * Math.PI * 2,
        phase2: seeded(i + 150) * Math.PI * 2,
      };
    });

    let rafId = 0;
    let lastTime = performance.now();
    let fireflyMix = sceneRef.current === 1 ? 1 : 0;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);

      if (document.hidden || sceneRef.current === 4) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      // Soften particle brightness inside central text zone so readability stays crisp
      const centerMinX = width * 0.24;
      const centerMaxX = width * 0.76;
      const centerMinY = height * 0.22;
      const centerMaxY = height * 0.68;

      for (let i = 0; i < pollen.length; i += 1) {
        const p = pollen[i];
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(t * 0.7 + p.phase) * 6) * dt;

        if (p.y < -8) {
          p.y = height + 8;
          p.x = seeded(i * 11 + t) * width;
        }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;

        const inTextBox =
          p.x > centerMinX &&
          p.x < centerMaxX &&
          p.y > centerMinY &&
          p.y < centerMaxY;
        const a = inTextBox ? p.alpha * 0.35 : p.alpha;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(227, 184, 102, ${a.toFixed(2)})`
          : `rgba(245, 240, 223, ${a.toFixed(2)})`;
        ctx.fill();
      }

      // Fireflies: Intro 1 only, smooth fade out when leaving Scene 1
      const targetFireflyMix = sceneRef.current === 1 ? 1 : 0;
      fireflyMix += (targetFireflyMix - fireflyMix) * Math.min(1, dt * 3.5);

      if (fireflyMix > 0.02) {
        for (let i = 0; i < fireflies.length; i += 1) {
          const f = fireflies[i];
          f.x += (f.vx + Math.sin(t * 0.45 + f.phase1) * 10) * dt;
          f.y += (f.vy + Math.cos(t * 0.38 + f.phase2) * 8) * dt;

          if (f.x < 16 || f.x > width - 16) f.vx *= -1;
          if (f.y < height * 0.14 || f.y > height * 0.9) f.vy *= -1;

          // Soft irregular glow (no rapid flashing)
          const pulse =
            0.42 +
            0.32 * Math.sin(t * 0.9 + f.phase1) +
            0.22 * Math.sin(t * 0.47 + f.phase2);
          const alpha = Math.max(0.14, Math.min(0.86, pulse)) * fireflyMix;

          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 6.0);
          grad.addColorStop(0, `rgba(245, 240, 223, ${alpha.toFixed(2)})`);
          grad.addColorStop(0.35, `rgba(227, 184, 102, ${(alpha * 0.72).toFixed(2)})`);
          grad.addColorStop(1, 'rgba(227, 184, 102, 0)');

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 6.0, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isMobile, qualityTier, reducedMotion]);

  if (reducedMotion || qualityTier === 'low') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none"
    />
  );
};
