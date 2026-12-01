import React, { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

interface BlurInTextProps {
  text: string;
  className?: string;
  wordClassName?: string;
  as?: 'h1' | 'h2' | 'p';
  delayOffset?: number;
  onComplete?: () => void;
}

const ENTRANCE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Word-by-word Blur In reveal when scrolled into view.
 * Observes the outer heading element so reverse scroll and Skip-back always trigger cleanly.
 */
export const BlurInText: React.FC<BlurInTextProps> = ({
  text,
  className = '',
  wordClassName = '',
  as: Component = 'h2',
  delayOffset = 0.08,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });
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
          <motion.span
            key={`${word}-${index}`}
            className={`inline-block ${wordClassName}`}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, filter: 'blur(14px)', y: 12 }
            }
            animate={
              isInView
                ? prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, filter: 'blur(0px)', y: 0 }
                : prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, filter: 'blur(14px)', y: 12 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.25 : 0.78,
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
        ))}
      </span>
    </Component>
  );
};
