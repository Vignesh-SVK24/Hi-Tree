import React, { useCallback, useEffect, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  type MotionStyle,
  type MotionValue,
} from 'motion/react';
import { PLANT_LAYER_CONFIG } from '../config/media';
import type { QualityTier } from '../utils/useQualityTier';
import {
  BroadLeaf,
  BudCluster,
  Fern,
  GrassTuft,
  HangingVine,
  PalmFrond,
} from './plants';
import {
  WindPlantGroup,
  type WindGroupRegistration,
} from './WindPlantGroup';

interface PlantFrameProps {
  activeScene: 1 | 2 | 3 | 4;
  qualityTier: QualityTier;
  introPlantsOpacity: MotionValue<number>;
  backY: MotionValue<number>;
  midY: MotionValue<number>;
  frontY: MotionValue<number>;
  curtainTopY: MotionValue<string>;
  curtainFrontLeftX: MotionValue<string>;
  curtainFrontRightX: MotionValue<string>;
  curtainMidLeftX: MotionValue<string>;
  curtainMidRightX: MotionValue<string>;
  curtainBackLeftX: MotionValue<string>;
  curtainBackRightX: MotionValue<string>;
  curtainOpacity: MotionValue<number>;
}

export const PlantFrame: React.FC<PlantFrameProps> = ({
  activeScene,
  qualityTier,
  introPlantsOpacity,
  backY,
  midY,
  frontY,
  curtainTopY,
  curtainFrontLeftX,
  curtainFrontRightX,
  curtainMidLeftX,
  curtainMidRightX,
  curtainBackLeftX,
  curtainBackRightX,
  curtainOpacity,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isVideoScene = activeScene === 4;
  const allowPointer = qualityTier === 'high' && !prefersReducedMotion;
  const isLow = qualityTier === 'low' || prefersReducedMotion;

  const backLayerRef = useRef<HTMLDivElement | null>(null);
  const midLayerRef = useRef<HTMLDivElement | null>(null);
  const frontLayerRef = useRef<HTMLDivElement | null>(null);

  const groupsRef = useRef<Map<string, WindGroupRegistration>>(new Map());
  const currentGroupRotRef = useRef<Map<string, number>>(new Map());

  const pointerRef = useRef({ x: 0, y: 0, active: false, clientX: 0, clientY: 0 });
  const parallaxCurrentRef = useRef({ x: 0, y: 0 });
  const rustleRef = useRef({ startMs: -10000, xRatio: 0.5 });
  const gustRef = useRef({ startMs: 1200, nextMs: 7500 });
  const tabHiddenRef = useRef(false);

  const registerGroup = useCallback(
    (id: string, reg: WindGroupRegistration | null) => {
      if (reg) {
        groupsRef.current.set(id, reg);
      } else {
        groupsRef.current.delete(id);
        currentGroupRotRef.current.delete(id);
      }
    },
    []
  );

  // Desktop pointer parallax & front-leaf bend-away + touch tap-on-empty-space rustle
  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    let tapDown: {
      x: number;
      y: number;
      scrollY: number;
      time: number;
      moved: boolean;
    } | null = null;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (tapDown) {
          const dist = Math.hypot(e.clientX - tapDown.x, e.clientY - tapDown.y);
          if (dist > 8) tapDown.moved = true;
        }
        return;
      }

      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerRef.current.clientX = e.clientX;
      pointerRef.current.clientY = e.clientY;
      pointerRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          'button, a, nav, video, input, select, textarea, [role="button"]'
        )
      ) {
        tapDown = null;
        return;
      }
      tapDown = {
        x: e.clientX,
        y: e.clientY,
        scrollY: window.scrollY,
        time: performance.now(),
        moved: false,
      };
    };

    const handleScroll = () => {
      if (tapDown) tapDown.moved = true;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' || !tapDown) return;
      const dt = performance.now() - tapDown.time;
      const dist = Math.hypot(e.clientX - tapDown.x, e.clientY - tapDown.y);
      const scrolled = Math.abs(window.scrollY - tapDown.scrollY) > 4;

      if (!tapDown.moved && !scrolled && dist <= 8 && dt < 350) {
        rustleRef.current = {
          startMs: performance.now(),
          xRatio: e.clientX / Math.max(1, window.innerWidth),
        };
      }
      tapDown = null;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [prefersReducedMotion]);

  // Single rAF wind-gust + pointer-bend + tap-rustle loop (zero React state updates)
  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    let rafId = 0;
    let lastTime = performance.now();

    const handleVis = () => {
      tabHiddenRef.current = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVis);

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (tabHiddenRef.current) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const smooth = Math.min(1, dt * 6);

      // 1. Update parallax offsets (disabled on Scene 3 or Balanced/Low)
      const targetPx =
        isVideoScene || !allowPointer || !pointerRef.current.active
          ? 0
          : pointerRef.current.x;
      const targetPy =
        isVideoScene || !allowPointer || !pointerRef.current.active
          ? 0
          : pointerRef.current.y;
      parallaxCurrentRef.current.x += (targetPx - parallaxCurrentRef.current.x) * smooth;
      parallaxCurrentRef.current.y += (targetPy - parallaxCurrentRef.current.y) * smooth;

      const px = parallaxCurrentRef.current.x;
      const py = parallaxCurrentRef.current.y;

      backLayerRef.current?.style.setProperty(
        '--px',
        `${(px * PLANT_LAYER_CONFIG.back.pointerRangePx).toFixed(2)}px`
      );
      backLayerRef.current?.style.setProperty(
        '--py',
        `${(py * PLANT_LAYER_CONFIG.back.pointerRangePx).toFixed(2)}px`
      );
      midLayerRef.current?.style.setProperty(
        '--px',
        `${(px * PLANT_LAYER_CONFIG.middle.pointerRangePx).toFixed(2)}px`
      );
      midLayerRef.current?.style.setProperty(
        '--py',
        `${(py * PLANT_LAYER_CONFIG.middle.pointerRangePx).toFixed(2)}px`
      );
      frontLayerRef.current?.style.setProperty(
        '--px',
        `${(px * PLANT_LAYER_CONFIG.front.pointerRangePx).toFixed(2)}px`
      );
      frontLayerRef.current?.style.setProperty(
        '--py',
        `${(py * PLANT_LAYER_CONFIG.front.pointerRangePx).toFixed(2)}px`
      );

      // 2. Schedule left-to-right wind gust every 6 to 10 seconds (intro scenes only)
      if (!isVideoScene && now >= gustRef.current.nextMs) {
        gustRef.current.startMs = now;
        const interval = 6000 + ((now * 13) % 4000);
        gustRef.current.nextMs = now + interval;
      }

      const gustElapsed = (now - gustRef.current.startMs) / 1000;
      const rustleElapsed = (now - rustleRef.current.startMs) / 1000;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      groupsRef.current.forEach((reg, id) => {
        let targetDeg = 0;

        // Soft L->R gust crossing over ~2.6s (intro only)
        if (!isVideoScene && gustElapsed >= 0 && gustElapsed <= 3.0) {
          const wavefront = gustElapsed / 1.05; // sweeps xRatio 0 -> 1 over 1.05s
          const localTime = wavefront - reg.xRatio * 0.7;
          if (localTime > 0 && localTime < 1.8) {
            targetDeg += Math.sin((localTime / 1.8) * Math.PI) * 4.2;
          }
        }

        // Desktop front leaves bend gently away from pointer up to 6.5deg (intro + High tier only)
        if (!isVideoScene && allowPointer && reg.isFront && pointerRef.current.active) {
          const rect = reg.el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const cx = rect.left + rect.width * 0.5;
            const cy = rect.top + rect.height * 0.5;
            const dx = cx - pointerRef.current.clientX;
            const dy = cy - pointerRef.current.clientY;
            const dist = Math.hypot(dx, dy);
            const radius = Math.max(240, vw * 0.26);
            if (dist < radius && vh > 0) {
              const strength = 1 - dist / radius;
              const sign = dx >= 0 ? 1 : -1;
              targetDeg += sign * strength * 6.5;
            }
          }
        }

        // Brief touch tap rustle on empty space (intro only)
        if (!isVideoScene && rustleElapsed >= 0 && rustleElapsed < 0.85) {
          const proximity = Math.max(0.4, 1 - Math.abs(reg.xRatio - rustleRef.current.xRatio));
          const decay = 1 - rustleElapsed / 0.85;
          targetDeg += Math.sin(rustleElapsed * 22) * 5.5 * decay * proximity;
        }

        const prev = currentGroupRotRef.current.get(id) ?? 0;
        const next = prev + (targetDeg - prev) * smooth;
        currentGroupRotRef.current.set(id, next);
        reg.el.style.setProperty('--wind-extra', `${next.toFixed(2)}deg`);
      });
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVis);
    };
  }, [allowPointer, isVideoScene, prefersReducedMotion]);

  return (
    <motion.div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none overflow-hidden z-[15] ${
        isLow ? 'animations-paused' : ''
      }`}
      style={
        {
          opacity: introPlantsOpacity,
          visibility: activeScene === 4 ? 'hidden' : 'visible',
          '--sway-mult': isVideoScene ? 0.5 : 1,
        } as unknown as MotionStyle
      }
    >
      {/* ================= BACK LAYER (3px static blur, 0.55 opacity, 0.3x scroll, 4px pointer) ================= */}
      <motion.div
        className="absolute inset-0"
        style={{
          opacity: PLANT_LAYER_CONFIG.back.opacity,
          filter: isLow ? 'none' : `blur(${PLANT_LAYER_CONFIG.back.staticBlurPx}px)`,
          ...(prefersReducedMotion ? undefined : { y: backY }),
        }}
      >
        <div ref={backLayerRef} className="plant-pointer-layer absolute inset-0">
          {/* Desktop Back Groups (6 asymmetrical groups) */}
          <div className="hidden md:block">
            <div className="absolute -top-6 -left-6 w-[320px] lg:w-[400px]">
              <WindPlantGroup species="palm" depth="back" seed={101} xRatio={0.08} growthDelay={0.1} registerGroup={registerGroup}>
                <PalmFrond variant={1} depth="back" />
              </WindPlantGroup>
            </div>
            <div className="absolute -top-4 -right-6 w-[290px] lg:w-[360px]">
              <WindPlantGroup species="palm" depth="back" seed={102} flipX xRatio={0.92} growthDelay={0.18} registerGroup={registerGroup}>
                <PalmFrond variant={0} depth="back" flipX />
              </WindPlantGroup>
            </div>
            <motion.div
              className="absolute top-[22vh] -left-6 w-[210px] lg:w-[240px]"
              style={prefersReducedMotion ? undefined : { x: curtainBackLeftX }}
            >
              <WindPlantGroup species="broad" depth="back" seed={103} xRatio={0.05} growthDelay={0.22} registerGroup={registerGroup}>
                <BroadLeaf variant={1} depth="back" />
              </WindPlantGroup>
            </motion.div>
            <motion.div
              className="absolute top-[28vh] -right-6 w-[195px] lg:w-[225px]"
              style={prefersReducedMotion ? undefined : { x: curtainBackRightX }}
            >
              <WindPlantGroup species="broad" depth="back" seed={104} flipX xRatio={0.95} growthDelay={0.26} registerGroup={registerGroup}>
                <BroadLeaf variant={2} depth="back" flipX />
              </WindPlantGroup>
            </motion.div>
            <div className="absolute bottom-[3vh] -left-4 w-[170px]">
              <WindPlantGroup species="fern" depth="back" seed={121} xRatio={0.06} growthDelay={0.24} registerGroup={registerGroup}>
                <Fern variant={2} depth="back" />
              </WindPlantGroup>
            </div>
            <div className="absolute bottom-[4vh] -right-4 w-[160px]">
              <WindPlantGroup species="fern" depth="back" seed={122} flipX xRatio={0.94} growthDelay={0.28} registerGroup={registerGroup}>
                <Fern variant={0} depth="back" flipX />
              </WindPlantGroup>
            </div>
          </div>

          {/* Mobile Back Groups (2 asymmetrical groups) */}
          <div className="md:hidden">
            <div className="absolute -top-4 -left-5 w-[165px]">
              <WindPlantGroup species="palm" depth="back" seed={201} xRatio={0.1} growthDelay={0.1} registerGroup={registerGroup}>
                <PalmFrond variant={1} depth="back" />
              </WindPlantGroup>
            </div>
            <div className="absolute -top-3 -right-5 w-[150px]">
              <WindPlantGroup species="palm" depth="back" seed={202} flipX xRatio={0.9} growthDelay={0.16} registerGroup={registerGroup}>
                <PalmFrond variant={0} depth="back" flipX />
              </WindPlantGroup>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ================= MIDDLE LAYER (1px static blur, 0.8 opacity, 0.6x scroll, 8px pointer) ================= */}
      <motion.div
        className="absolute inset-0"
        style={{
          opacity: PLANT_LAYER_CONFIG.middle.opacity,
          filter: isLow ? 'none' : `blur(${PLANT_LAYER_CONFIG.middle.staticBlurPx}px)`,
          ...(prefersReducedMotion ? undefined : { y: midY }),
        }}
      >
        <div ref={midLayerRef} className="plant-pointer-layer absolute inset-0">
          {/* Desktop Middle Groups (8 asymmetrical groups) */}
          <div className="hidden md:block">
            <motion.div
              className="absolute -top-2 left-[12vw] w-[62px]"
              style={prefersReducedMotion ? undefined : { y: curtainTopY, opacity: curtainOpacity }}
            >
              <WindPlantGroup species="vine" depth="middle" seed={105} xRatio={0.14} growthDelay={0.14} registerGroup={registerGroup}>
                <HangingVine variant={0} depth="middle" />
              </WindPlantGroup>
            </motion.div>
            <motion.div
              className="absolute -top-2 left-[24vw] w-[48px]"
              style={prefersReducedMotion ? undefined : { y: curtainTopY, opacity: curtainOpacity }}
            >
              <WindPlantGroup species="vine" depth="middle" seed={106} xRatio={0.26} growthDelay={0.22} registerGroup={registerGroup}>
                <HangingVine variant={2} depth="middle" />
              </WindPlantGroup>
            </motion.div>
            <motion.div
              className="absolute -top-2 right-[23vw] w-[52px]"
              style={prefersReducedMotion ? undefined : { y: curtainTopY, opacity: curtainOpacity }}
            >
              <WindPlantGroup species="vine" depth="middle" seed={107} xRatio={0.75} growthDelay={0.28} registerGroup={registerGroup}>
                <HangingVine variant={1} depth="middle" />
              </WindPlantGroup>
            </motion.div>
            <motion.div
              className="absolute -top-2 right-[11vw] w-[64px]"
              style={prefersReducedMotion ? undefined : { y: curtainTopY, opacity: curtainOpacity }}
            >
              <WindPlantGroup species="vine" depth="middle" seed={108} xRatio={0.87} growthDelay={0.34} registerGroup={registerGroup}>
                <HangingVine variant={0} depth="middle" />
              </WindPlantGroup>
            </motion.div>

            <motion.div
              className="absolute top-[14vh] -left-4 w-[180px]"
              style={prefersReducedMotion ? undefined : { x: curtainMidLeftX, opacity: curtainOpacity }}
            >
              <WindPlantGroup species="fern" depth="middle" seed={109} xRatio={0.05} growthDelay={0.2} registerGroup={registerGroup}>
                <Fern variant={0} depth="middle" />
              </WindPlantGroup>
            </motion.div>
            <motion.div
              className="absolute top-[22vh] -right-4 w-[170px]"
              style={prefersReducedMotion ? undefined : { x: curtainMidRightX, opacity: curtainOpacity }}
            >
              <WindPlantGroup species="fern" depth="middle" seed={110} flipX xRatio={0.95} growthDelay={0.26} registerGroup={registerGroup}>
                <Fern variant={1} depth="middle" flipX />
              </WindPlantGroup>
            </motion.div>

            <div className="absolute -bottom-2 left-[5vw] w-[155px]">
              <WindPlantGroup species="fern" depth="middle" seed={111} xRatio={0.09} growthDelay={0.3} registerGroup={registerGroup}>
                <Fern variant={2} depth="middle" />
              </WindPlantGroup>
            </div>
            <div className="absolute -bottom-2 right-[5vw] w-[145px]">
              <WindPlantGroup species="fern" depth="middle" seed={112} flipX xRatio={0.91} growthDelay={0.36} registerGroup={registerGroup}>
                <Fern variant={0} depth="middle" flipX />
              </WindPlantGroup>
            </div>
          </div>

          {/* Mobile Middle Groups (5 asymmetrical groups) */}
          <div className="md:hidden">
            <div className="absolute -top-2 left-[14vw] w-[38px]">
              <WindPlantGroup species="vine" depth="middle" seed={203} xRatio={0.16} growthDelay={0.14} registerGroup={registerGroup}>
                <HangingVine variant={2} depth="middle" />
              </WindPlantGroup>
            </div>
            <div className="absolute -top-2 left-[52vw] w-[32px]">
              <WindPlantGroup species="vine" depth="middle" seed={204} xRatio={0.54} growthDelay={0.22} registerGroup={registerGroup}>
                <HangingVine variant={1} depth="middle" />
              </WindPlantGroup>
            </div>
            <div className="absolute -top-2 right-[12vw] w-[40px]">
              <WindPlantGroup species="vine" depth="middle" seed={205} xRatio={0.85} growthDelay={0.28} registerGroup={registerGroup}>
                <HangingVine variant={0} depth="middle" />
              </WindPlantGroup>
            </div>

            <div className="absolute -bottom-2 -left-3 w-[108px]">
              <WindPlantGroup species="fern" depth="middle" seed={206} xRatio={0.08} growthDelay={0.24} registerGroup={registerGroup}>
                <Fern variant={0} depth="middle" />
              </WindPlantGroup>
            </div>
            <div className="absolute bottom-[68px] -right-3 w-[98px]">
              <WindPlantGroup species="fern" depth="middle" seed={207} flipX xRatio={0.92} growthDelay={0.3} registerGroup={registerGroup}>
                <Fern variant={1} depth="middle" flipX />
              </WindPlantGroup>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ================= FRONT LAYER (0px blur, 1 opacity, 1x scroll, 14px pointer) ================= */}
      <motion.div
        className="absolute inset-0"
        style={{
          opacity: PLANT_LAYER_CONFIG.front.opacity,
          ...(prefersReducedMotion ? undefined : { y: frontY }),
        }}
      >
        <div ref={frontLayerRef} className="plant-pointer-layer absolute inset-0">
          {/* Desktop Front Groups (8 asymmetrical groups => 22 total <= 24) */}
          <div className="hidden md:block">
            <motion.div
              className="absolute -top-5 -left-4 w-[235px] lg:w-[285px]"
              style={prefersReducedMotion ? undefined : { x: curtainFrontLeftX }}
            >
              <WindPlantGroup species="palm" depth="front" seed={113} xRatio={0.08} growthDelay={0.12} registerGroup={registerGroup}>
                <PalmFrond variant={0} depth="front" />
              </WindPlantGroup>
            </motion.div>
            <motion.div
              className="absolute -top-4 -right-4 w-[210px] lg:w-[255px]"
              style={prefersReducedMotion ? undefined : { x: curtainFrontRightX }}
            >
              <WindPlantGroup species="palm" depth="front" seed={114} flipX xRatio={0.92} growthDelay={0.18} registerGroup={registerGroup}>
                <PalmFrond variant={2} depth="front" flipX />
              </WindPlantGroup>
            </motion.div>

            <motion.div
              className="absolute top-[38vh] -left-3 w-[195px]"
              style={
                prefersReducedMotion
                  ? { opacity: curtainOpacity }
                  : { x: curtainFrontLeftX, opacity: curtainOpacity }
              }
            >
              <WindPlantGroup species="broad" depth="front" seed={115} xRatio={0.06} growthDelay={0.24} registerGroup={registerGroup}>
                <BroadLeaf variant={0} depth="front" />
              </WindPlantGroup>
            </motion.div>
            <motion.div
              className="absolute top-[43vh] -right-4 w-[180px]"
              style={
                prefersReducedMotion
                  ? { opacity: curtainOpacity }
                  : { x: curtainFrontRightX, opacity: curtainOpacity }
              }
            >
              <WindPlantGroup species="broad" depth="front" seed={116} flipX xRatio={0.94} growthDelay={0.3} registerGroup={registerGroup}>
                <BroadLeaf variant={1} depth="front" flipX />
              </WindPlantGroup>
            </motion.div>

            <div className="absolute -bottom-2 left-[1vw] w-[140px]">
              <WindPlantGroup species="grass" depth="front" seed={117} xRatio={0.05} growthDelay={0.28} registerGroup={registerGroup}>
                <GrassTuft variant={0} depth="front" />
              </WindPlantGroup>
            </div>
            <div className="absolute -bottom-1 left-[13vw] w-[58px]">
              <WindPlantGroup species="bud" depth="front" seed={118} xRatio={0.14} growthDelay={0.34} registerGroup={registerGroup}>
                <BudCluster variant={0} depth="front" />
              </WindPlantGroup>
            </div>
            <div className="absolute -bottom-1 right-[12vw] w-[54px]">
              <WindPlantGroup species="bud" depth="front" seed={119} flipX xRatio={0.87} growthDelay={0.38} registerGroup={registerGroup}>
                <BudCluster variant={1} depth="front" flipX />
              </WindPlantGroup>
            </div>
            <div className="absolute -bottom-2 right-[1vw] w-[134px]">
              <WindPlantGroup species="grass" depth="front" seed={120} flipX xRatio={0.95} growthDelay={0.32} registerGroup={registerGroup}>
                <GrassTuft variant={2} depth="front" flipX />
              </WindPlantGroup>
            </div>
          </div>

          {/* Mobile Front Groups (5 asymmetrical groups => 12 total <= 12) */}
          <div className="md:hidden">
            <div className="absolute -top-3 -left-3 w-[142px]">
              <WindPlantGroup species="palm" depth="front" seed={208} xRatio={0.1} growthDelay={0.12} registerGroup={registerGroup}>
                <PalmFrond variant={0} depth="front" />
              </WindPlantGroup>
            </div>
            <div className="absolute -top-2 -right-3 w-[126px]">
              <WindPlantGroup species="palm" depth="front" seed={209} flipX xRatio={0.9} growthDelay={0.18} registerGroup={registerGroup}>
                <PalmFrond variant={2} depth="front" flipX />
              </WindPlantGroup>
            </div>
            <div className="absolute top-[28vh] -left-6 w-[84px]">
              <WindPlantGroup species="broad" depth="front" seed={212} xRatio={0.06} growthDelay={0.22} registerGroup={registerGroup}>
                <BroadLeaf variant={0} depth="front" />
              </WindPlantGroup>
            </div>

            <div className="absolute -bottom-2 left-1 w-[92px]">
              <WindPlantGroup species="grass" depth="front" seed={210} xRatio={0.1} growthDelay={0.26} registerGroup={registerGroup}>
                <GrassTuft variant={1} depth="front" />
              </WindPlantGroup>
            </div>
            <div className="absolute bottom-[68px] right-1 w-[52px]">
              <WindPlantGroup species="bud" depth="front" seed={211} flipX xRatio={0.9} growthDelay={0.32} registerGroup={registerGroup}>
                <BudCluster variant={0} depth="front" flipX />
              </WindPlantGroup>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
