import React, { useCallback, useRef } from 'react';
import { motion, useInView, useReducedMotion, type MotionValue } from 'motion/react';
import { handleGlassPointerMove } from '../utils/glassPointer';
import { LeafIcon } from './Icons';
import { BlurInText } from './BlurInText';

interface SceneIntro3Props {
  onComplete?: () => void;
  onSkipIntro: () => void;
  contentScale: MotionValue<number>;
  contentOpacity: MotionValue<number>;
  contentFilter: MotionValue<string>;
}

const ENTRANCE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Intro 3: Department name with Blur In animation and Obsidian (Balthazar) font at reduced size + Presents pill.
 */
export const SceneIntro3: React.FC<SceneIntro3Props> = ({
  onComplete,
  onSkipIntro,
  contentScale,
  contentOpacity,
  contentFilter,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const presentsRef = useRef<HTMLDivElement | null>(null);
  const presentsInView = useInView(presentsRef, { once: true, amount: 0.2 });
  const decodeDoneRef = useRef(false);
  const presentsDoneRef = useRef(false);
  const completedRef = useRef(false);

  const maybeNotifyComplete = useCallback(() => {
    if (
      decodeDoneRef.current &&
      presentsDoneRef.current &&
      !completedRef.current
    ) {
      completedRef.current = true;
      onComplete?.();
    }
  }, [onComplete]);

  const handleDecodeComplete = useCallback(() => {
    decodeDoneRef.current = true;
    maybeNotifyComplete();
  }, [maybeNotifyComplete]);

  return (
    <section
      id="scene-3"
      aria-label="Artificial Intelligence and Machine Learning"
      className="relative min-h-[100svh] snap-start flex flex-col items-center justify-between px-4 py-6 sm:px-8 sm:py-8 [@media(max-height:500px)]:py-2 z-20"
    >
      <div className="h-6 [@media(max-height:500px)]:hidden" aria-hidden="true" />

      <motion.div
        className="w-full max-w-3xl flex flex-col items-center text-center gap-5 [@media(max-height:500px)]:gap-3 my-auto pb-10 sm:pb-8 [@media(max-height:500px)]:pb-6"
        style={
          prefersReducedMotion
            ? { opacity: contentOpacity }
            : {
                scale: contentScale,
                opacity: contentOpacity,
                filter: contentFilter,
              }
        }
      >
        <BlurInText
          text="Artificial Intelligence and Machine Learning"
          as="h2"
          className="font-department font-normal text-[1.75rem] sm:text-4xl md:text-[2.65rem] lg:text-5xl [@media(max-height:500px)]:text-xl leading-[1.16] tracking-[0.01em] max-w-3xl text-center text-balance px-3 drop-shadow-[0_4px_20px_rgba(6,21,13,0.95)]"
          wordClassName="bg-gradient-to-br from-[#fffdf7] via-[#d7f2dc] to-[#a8c96a] bg-clip-text text-transparent"
          delayOffset={0.08}
          onComplete={handleDecodeComplete}
        />

        {/* Thin gold botanical divider drawing from center outward */}
        <motion.div
          aria-hidden="true"
          className="flex items-center justify-center gap-3 w-44 sm:w-56"
          initial={prefersReducedMotion ? { opacity: 0 } : { scaleX: 0, opacity: 0 }}
          whileInView={prefersReducedMotion ? { opacity: 1 } : { scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: prefersReducedMotion ? 0.25 : 0.65,
            delay: prefersReducedMotion ? 0 : 0.75,
            ease: ENTRANCE_EASE,
          }}
        >
          <span className="h-px flex-1 bg-gradient-to-l from-[#e3b866] to-transparent" />
          <LeafIcon className="w-4 h-4 text-[#e3b866] shrink-0" />
          <span className="h-px flex-1 bg-gradient-to-r from-[#e3b866] to-transparent" />
        </motion.div>

        {/* Presents pill */}
        <motion.div
          ref={presentsRef}
          onPointerMove={handleGlassPointerMove}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 18, filter: 'blur(8px)' }
          }
          animate={
            presentsInView
              ? prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, filter: 'blur(0px)' }
              : prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, filter: 'blur(8px)' }
          }
          transition={{
            duration: prefersReducedMotion ? 0.25 : 0.65,
            delay: prefersReducedMotion ? 0 : 0.95,
            ease: ENTRANCE_EASE,
          }}
          onAnimationComplete={() => {
            if (presentsInView && !presentsDoneRef.current) {
              presentsDoneRef.current = true;
              maybeNotifyComplete();
            }
          }}
          className="liquid-glass rounded-full px-7 py-2.5 flex items-center gap-2"
        >
          <span className="text-sm sm:text-base font-medium uppercase tracking-[0.26em] text-[#f5f0df]">
            Presents
          </span>
        </motion.div>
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
