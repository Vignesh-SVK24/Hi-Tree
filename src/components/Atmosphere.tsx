import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion, type MotionValue } from 'motion/react';
import type { QualityTier } from '../utils/useQualityTier';
import { NatureCanvas } from './NatureCanvas';

interface AtmosphereProps {
  activeScene: 1 | 2 | 3 | 4;
  introOpacity: MotionValue<number>;
  intro2Warmth: MotionValue<number>;
  qualityTier: QualityTier;
}

const SUNLIGHT_RAYS = [
  { angle: '22deg', left: '-8%', width: '16vw', duration: '9.5s', delay: '0s', mobile: true },
  { angle: '34deg', left: '6%', width: '12vw', duration: '11.2s', delay: '-3s', mobile: true },
  { angle: '45deg', left: '18%', width: '10vw', duration: '8.4s', delay: '-5s', mobile: false },
  { angle: '16deg', left: '-16%', width: '14vw', duration: '10.6s', delay: '-2s', mobile: false },
];

const MIST_LAYERS = [
  { bottom: '0%', height: '28vh', duration: '34s', delay: '0s', alpha: '0.1', mobile: true },
  { bottom: '6%', height: '24vh', duration: '44s', delay: '-14s', alpha: '0.075', mobile: true },
  { bottom: '12%', height: '20vh', duration: '49s', delay: '-22s', alpha: '0.055', mobile: false },
];

const FALLING_LEAVES = [
  { left: '8%', duration: '11.5s', delay: '-2s', color: '#6fa845', size: 16, mobile: true },
  { left: '18%', duration: '13.8s', delay: '-7s', color: '#4f8a3d', size: 14, mobile: false },
  { left: '78%', duration: '10.4s', delay: '-4s', color: '#a8c96a', size: 15, mobile: true },
  { left: '88%', duration: '14.2s', delay: '-9s', color: '#6fa845', size: 13, mobile: true },
  { left: '12%', duration: '12.6s', delay: '-5.5s', color: '#7a9a4a', size: 14, mobile: false },
  { left: '83%', duration: '9.8s', delay: '-1.5s', color: '#4f8a3d', size: 16, mobile: false },
];

const DEW_GLINTS = [
  { left: '9%', top: '12%', duration: '6.5s', delay: '0.8s', mobile: true },
  { left: '89%', top: '14%', duration: '7.8s', delay: '3.2s', mobile: true },
  { left: '14%', top: '86%', duration: '8.4s', delay: '1.9s', mobile: true },
  { left: '85%', top: '82%', duration: '7.1s', delay: '4.5s', mobile: false },
  { left: '7%', top: '48%', duration: '9.2s', delay: '2.6s', mobile: false },
];

/**
 * Intro-Only Atmosphere & Nature Effects:
 * - Cross-fades Misty Dawn -> Warm Morning with scroll
 * - 4/2 Sunlight rays, 3/2 Mist layers, shared canvas Pollen (35/15) + Intro-1 Fireflies (8/4),
 *   6/3 Falling leaves, 5/3 Dew glints, and 1 Intro-2 desktop Butterfly
 * - Fades completely to 0 and pauses before Scene 3 so zero effects cover the video.
 */
export const Atmosphere: React.FC<AtmosphereProps> = ({
  activeScene,
  introOpacity,
  intro2Warmth,
  qualityTier,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const paused = activeScene === 4 || prefersReducedMotion;
  const isLow = qualityTier === 'low' || prefersReducedMotion;
  const isBalanced = qualityTier === 'balanced';

  return (
    <motion.div
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${
        paused ? 'animations-paused' : ''
      }`}
      style={{
        opacity: introOpacity,
        visibility: activeScene === 4 ? 'hidden' : 'visible',
      }}
      aria-hidden="true"
    >
      {/* 0.0s: Background and light fade in */}
      <motion.div
        className="absolute inset-0"
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: prefersReducedMotion ? 0.2 : 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Intro 1: Misty Dawn */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 30% 20%, rgba(207, 235, 211, 0.14) 0%, transparent 56%), linear-gradient(180deg, #06150d 0%, #0d2a1b 50%, #06150d 100%)',
          }}
        />

        {/* Intro 2: Warm Morning */}
        <motion.div
          className="absolute inset-0"
          style={{
            opacity: intro2Warmth,
            background:
              'radial-gradient(circle at 35% 15%, rgba(227, 184, 102, 0.16) 0%, transparent 56%), linear-gradient(180deg, #081c11 0%, #14432a 50%, #07170e 100%)',
          }}
        />
      </motion.div>

      {/* 4 Desktop / 2 Mobile Upper-Left Sunlight Rays */}
      {SUNLIGHT_RAYS.map((ray, idx) => (
        <div
          key={idx}
          className={`nature-ray absolute -top-[18vh] h-[115vh] origin-top ${
            ray.mobile ? '' : 'hidden md:block'
          }`}
          style={{
            left: ray.left,
            width: ray.width,
            transform: `rotate(-${ray.angle})`,
            animationDuration: ray.duration,
            animationDelay: ray.delay,
            background:
              'linear-gradient(180deg, rgba(227, 184, 102, 0.16) 0%, rgba(245, 240, 223, 0.05) 48%, transparent 86%)',
          }}
        />
      ))}

      {/* 3 Desktop / 2 Mobile Drifting Mist Layers near bottom */}
      {MIST_LAYERS.map((mist, idx) => (
        <div
          key={idx}
          className={`nature-mist absolute -inset-x-[14vw] rounded-full ${
            mist.mobile ? '' : 'hidden md:block'
          }`}
          style={{
            bottom: mist.bottom,
            height: mist.height,
            animationDuration: mist.duration,
            animationDelay: mist.delay,
            background: `radial-gradient(ellipse at 50% 65%, rgba(207, 235, 211, ${mist.alpha}) 0%, rgba(20, 67, 42, 0.04) 55%, transparent 80%)`,
          }}
        />
      ))}

      {/* Shared Canvas: Pollen (35/15) + Intro 1 Fireflies (8/4) */}
      <NatureCanvas
        activeScene={activeScene}
        reducedMotion={prefersReducedMotion}
        isMobile={isMobile}
        qualityTier={qualityTier}
      />

      {/* 6 Desktop / 3 Mobile Falling Leaves (halved on Balanced, skipped on Low/Reduced) */}
      {!isLow &&
        FALLING_LEAVES.filter((_, i) => !isBalanced || i % 2 === 0).map((lf, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className={`nature-fall absolute top-0 ${
              lf.mobile ? '' : 'hidden md:block'
            }`}
            style={{
              left: lf.left,
              width: `${lf.size}px`,
              height: `${lf.size}px`,
              animationDuration: lf.duration,
              animationDelay: lf.delay,
            }}
            fill="none"
          >
            <path
              d="M4 20 C5 10, 12 4, 21 3 C20 12, 14 19, 4 20 Z"
              fill={lf.color}
              opacity="0.82"
            />
            <path d="M5 19 L18 6" stroke="#cfebd3" strokeOpacity="0.45" strokeWidth="1" />
          </svg>
        ))}

      {/* 5 Desktop / 3 Mobile Dew Glints near outer leaf tips */}
      {!isLow &&
        DEW_GLINTS.map((dew, idx) => (
          <span
            key={idx}
            className={`nature-dew absolute w-2.5 h-2.5 rounded-full ${
              dew.mobile ? '' : 'hidden md:block'
            }`}
            style={{
              left: dew.left,
              top: dew.top,
              animationDuration: dew.duration,
              animationDelay: dew.delay,
              background:
                'radial-gradient(circle, #f5f0df 0%, rgba(227, 184, 102, 0.7) 45%, transparent 75%)',
              boxShadow: '0 0 8px rgba(245, 240, 223, 0.65)',
            }}
          />
        ))}

      {/* 1 Butterfly (Intro 2 only, Desktop only) */}
      {!isLow && (
        <motion.div
          className="hidden md:block absolute top-[18vh] left-0"
          style={{ opacity: intro2Warmth }}
        >
          <div className="nature-butterfly">
            <svg viewBox="0 0 36 32" className="w-8 h-8" fill="none">
              <g className="butterfly-wing">
                <path
                  d="M17 16 C11 6, 2 4, 3 13 C4 18, 11 19, 17 16 Z"
                  fill="#e3b866"
                  opacity="0.85"
                />
                <path
                  d="M17 17 C11 20, 6 26, 10 29 C14 30, 16 24, 17 17 Z"
                  fill="#a8c96a"
                  opacity="0.8"
                />
                <path
                  d="M19 16 C25 6, 34 4, 33 13 C32 18, 25 19, 19 16 Z"
                  fill="#e3b866"
                  opacity="0.85"
                />
                <path
                  d="M19 17 C25 20, 30 26, 26 29 C22 30, 20 24, 19 17 Z"
                  fill="#a8c96a"
                  opacity="0.8"
                />
              </g>
              <path d="M18 10 L18 25" stroke="#5a4a2f" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};
