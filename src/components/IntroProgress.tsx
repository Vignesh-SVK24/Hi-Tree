import React from 'react';
import { LeafIcon } from './Icons';

interface IntroProgressProps {
  activeScene: 1 | 2 | 3 | 4;
}

export const IntroProgress: React.FC<IntroProgressProps> = ({ activeScene }) => {
  if (activeScene === 4) return null;

  return (
    <div
      role="status"
      aria-label={`Intro progress: scene ${activeScene} of 3`}
      className="fixed left-4 top-1/2 -translate-y-1/2 z-30 hidden sm:flex max-[540px]:hidden flex-col items-center gap-2.5 pointer-events-none rounded-full bg-[#06150d]/60 backdrop-blur-md border border-[#cfebd3]/15 px-1.5 py-2.5"
    >
      <span className="sr-only">Intro {activeScene} of 3</span>
      {[1, 2, 3].map((step) => {
        const isCurrent = step === activeScene;
        const isPast = step < activeScene;
        return (
          <span
            key={step}
            aria-current={isCurrent ? 'step' : undefined}
            aria-hidden="true"
            className={`transition-all duration-300 flex items-center justify-center rounded-full ${
              isCurrent
                ? 'w-7 h-7 bg-[#14432a]/60 border border-[#e3b866]/70 text-[#e3b866] scale-105'
                : isPast
                  ? 'w-5 h-5 text-[#a8c96a]'
                  : 'w-5 h-5 text-[#cfebd3]/45'
            }`}
          >
            <LeafIcon className={isCurrent ? 'w-3.5 h-3.5' : 'w-3 h-3'} />
          </span>
        );
      })}
    </div>
  );
};
