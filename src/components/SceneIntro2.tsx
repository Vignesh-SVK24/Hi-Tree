import React from 'react';
import { motion, useReducedMotion, type MotionValue } from 'motion/react';
import { handleGlassPointerMove } from '../utils/glassPointer';
import { MaskRiseText } from './MaskRiseText';

interface SceneIntro2Props {
  onComplete?: () => void;
  onSkipIntro: () => void;
  contentY: MotionValue<number>;
  contentScale: MotionValue<number>;
  contentOpacity: MotionValue<number>;
  contentFilter: MotionValue<string>;
}

/**
 * Intro 2: College name with Mask Rise animation and Topaz (Fertigo / Ovo) serif font at reduced size.
 */
export const SceneIntro2: React.FC<SceneIntro2Props> = ({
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
      id="scene-2"
      aria-label="Hindusthan College of Engineering and Technology"
      className="relative min-h-[100svh] snap-start flex flex-col items-center justify-between px-4 py-6 sm:px-8 sm:py-8 [@media(max-height:500px)]:py-2 z-20"
    >
      <div className="h-6 [@media(max-height:500px)]:hidden" aria-hidden="true" />

      <motion.div
        className="w-full max-w-3xl flex flex-col items-center text-center gap-5 [@media(max-height:500px)]:gap-3 my-auto pb-10 sm:pb-8 [@media(max-height:500px)]:pb-6"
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
        <MaskRiseText
          text="Hindusthan College of Engineering and Technology"
          as="h1"
          className="font-college font-normal text-[1.75rem] sm:text-4xl md:text-[2.65rem] lg:text-5xl [@media(max-height:500px)]:text-xl leading-[1.16] tracking-[-0.01em] max-w-3xl text-center text-balance px-3 drop-shadow-[0_4px_18px_rgba(6,21,13,0.95)]"
          wordClassName="bg-gradient-to-br from-[#fffdf7] via-[#f6e5b8] to-[#e3b866] bg-clip-text text-transparent"
          delayOffset={0.08}
          onComplete={onComplete}
        />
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
