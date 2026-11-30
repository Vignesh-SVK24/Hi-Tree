import React from 'react';
import { motion, useReducedMotion, type MotionValue } from 'motion/react';
import { handleGlassPointerMove } from '../utils/glassPointer';
import { LogoReveal } from './LogoReveal';

interface SceneIntro1Props {
  onComplete?: () => void;
  onSkipIntro: () => void;
  contentY: MotionValue<number>;
  contentScale: MotionValue<number>;
  contentOpacity: MotionValue<number>;
  contentFilter: MotionValue<string>;
}

/**
 * Intro 1: Large logo zooms out & moves backwards over the mossy stone pedestal, then advances automatically.
 */
export const SceneIntro1: React.FC<SceneIntro1Props> = ({
  onComplete,
  onSkipIntro,
  contentY,
  contentScale,
  contentOpacity,
  contentFilter,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="scene-1"
      aria-label="Hindusthan College of Engineering and Technology Logo"
      className="relative min-h-[100svh] snap-start flex flex-col items-center justify-between px-4 pt-6 pb-4 sm:px-8 sm:pt-10 sm:pb-6 [@media(max-height:500px)]:py-2 z-20"
    >
      <div className="h-2 sm:h-4 [@media(max-height:500px)]:hidden" aria-hidden="true" />

      {/* Centered big logo zoom-out */}
      <motion.div
        className="w-full max-w-4xl flex flex-col items-center text-center gap-6 sm:gap-8 [@media(max-height:500px)]:gap-2 my-auto pb-8 sm:pb-6 [@media(max-height:500px)]:pb-10"
        style={
          prefersReducedMotion
            ? { opacity: contentOpacity }
            : {
                y: contentY,
                scale: contentScale,
                opacity: contentOpacity,
                filter: contentFilter,
              }
        }
      >
        <LogoReveal onComplete={onComplete} />
      </motion.div>

      <div className="w-full max-w-5xl flex items-center justify-center pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={onSkipIntro}
          onPointerMove={handleGlassPointerMove}
          className="liquid-glass glass-interactive focus-ring-gold rounded-full min-h-[48px] px-5 py-2.5 text-sm font-medium cursor-pointer"
        >
          Skip intro
        </button>
      </div>
    </section>
  );
};
