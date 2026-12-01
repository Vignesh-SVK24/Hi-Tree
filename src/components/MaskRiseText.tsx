import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

interface MaskRiseTextProps {
  text: string;
  className?: string;
  wordClassName?: string;
  as?: 'h1' | 'h2' | 'p';
  delayOffset?: number;
  onComplete?: () => void;
}

const ENTRANCE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Masked upward rise reveal per word (plays once when heading enters view).
 * Observes the outer heading container with useInView so clipped inner spans at y:115%
 * never block IntersectionObserver on scroll-up or Skip-back.
 */
export const MaskRiseText: React.FC<MaskRiseTextProps> = ({
  text,
  className = '',
  wordClassName = '',
  as: Component = 'h2',
  delayOffset = 0.05,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.1 });
  const completedRef = useRef(false);
  const words = text.split(' ');

  return (
    <Component ref={containerRef} className={className}>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className="flex flex-wrap justify-center"
        style={{ columnGap: '0.28em', rowGap: '0.06em' }}
      >
        {words.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="inline-block overflow-hidden py-[0.08em] px-[0.06em] -my-[0.08em] -mx-[0.06em]"
          >
            <motion.span
              className={`inline-block ${wordClassName}`}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { y: '115%', opacity: 0 }
              }
              animate={
                isInView
                  ? prefersReducedMotion
                    ? { opacity: 1 }
                    : { y: '0%', opacity: 1 }
                  : prefersReducedMotion
                    ? { opacity: 0 }
                    : { y: '115%', opacity: 0 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.25 : 0.72,
                delay: prefersReducedMotion ? 0 : delayOffset + index * 0.09,
                ease: ENTRANCE_EASE,
              }}
              onAnimationComplete={() => {
                if (
                  index === words.length - 1 &&
                  isInView &&
                  !completedRef.current
                ) {
                  completedRef.current = true;
                  onComplete?.();
                }
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </span>
    </Component>
  );
};
