import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MEDIA_PATHS } from '../config/media';
import { handleGlassPointerMove } from '../utils/glassPointer';

interface LogoRevealProps {
  className?: string;
  onComplete?: () => void;
}

const ENTRANCE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Intro 1 Logo: Starts large & zoomed forward, then smoothly moves backwards with a zoom-out animation.
 */
export const LogoReveal: React.FC<LogoRevealProps> = ({
  className = '',
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const completedRef = React.useRef(false);

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <motion.div
        aria-hidden="true"
        className="absolute -inset-10 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(227, 184, 102, 0.24) 0%, rgba(122, 154, 74, 0.16) 45%, transparent 72%)',
        }}
        initial={{ opacity: 0, scale: 1.45 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: prefersReducedMotion ? 0.25 : 1.45,
          ease: ENTRANCE_EASE,
        }}
      />

      <motion.div
        onPointerMove={handleGlassPointerMove}
        className="liquid-glass relative z-10 rounded-2xl p-2 sm:p-2.5"
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 1.68, y: 24 }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 1, scale: [1.68, 1.68, 0.88], y: [24, 24, -10] }
        }
        transition={{
          duration: prefersReducedMotion ? 0.25 : 1.75,
          times: prefersReducedMotion ? undefined : [0, 0.18, 1],
          ease: ENTRANCE_EASE,
        }}
        onAnimationComplete={() => {
          if (!completedRef.current) {
            completedRef.current = true;
            onComplete?.();
          }
        }}
      >
        <img
          src={MEDIA_PATHS.logo}
          alt="Hindusthan College of Engineering and Technology"
          className="block rounded-xl h-28 w-auto sm:h-36 md:h-44 max-h-[26svh] [@media(max-height:500px)]:h-20 object-contain"
        />
      </motion.div>
    </div>
  );
};
