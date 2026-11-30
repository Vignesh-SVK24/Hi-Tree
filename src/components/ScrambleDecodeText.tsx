import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

interface ScrambleDecodeTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'p';
  delayMs?: number;
  onComplete?: () => void;
}

const UPPER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER_CHARS = 'abcdefghijklmnopqrstuvwxyz';

/**
 * Scramble Decode text animation that decodes left-to-right when scrolled into view.
 * Plays once on reveal; respects prefers-reduced-motion; screen readers read the full phrase.
 */
export const ScrambleDecodeText: React.FC<ScrambleDecodeTextProps> = ({
  text,
  className = '',
  as: Component = 'h2',
  delayMs = 120,
  onComplete,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLHeadingElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.15 });
  const hasRunRef = useRef(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const [display, setDisplay] = useState<string>(text);

  useEffect(() => {
    if (!isInView || hasRunRef.current || prefersReducedMotion) {
      if (prefersReducedMotion) {
        setDisplay(text);
        if (isInView && !completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current?.();
        }
      }
      return undefined;
    }

    hasRunRef.current = true;
    const totalDuration = 1150;
    let rafId = 0;
    let startTime = 0;

    const timer = window.setTimeout(() => {
      const tick = (now: number) => {
        if (startTime === 0) startTime = now;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / totalDuration);
        const resolvedCount = Math.floor(progress * text.length);

        let next = '';
        for (let i = 0; i < text.length; i += 1) {
          const ch = text[i];
          if (ch === ' ' || i < resolvedCount) {
            next += ch;
          } else {
            const pool = ch >= 'A' && ch <= 'Z' ? UPPER_CHARS : LOWER_CHARS;
            const seed = Math.floor((now * 0.04 + i * 7.3) % pool.length);
            next += pool[seed];
          }
        }
        setDisplay(next);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplay(text);
          if (!completedRef.current) {
            completedRef.current = true;
            onCompleteRef.current?.();
          }
        }
      };

      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [delayMs, isInView, prefersReducedMotion, text]);

  return (
    <Component ref={containerRef} className={className}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        className="inline-block"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.25 : 0.45, ease: 'easeOut' }}
      >
        {display}
      </motion.span>
    </Component>
  );
};
