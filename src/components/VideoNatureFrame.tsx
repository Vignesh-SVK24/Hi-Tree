import React, { useId } from 'react';

interface VideoNatureFrameProps {
  reducedMotion: boolean;
}

const CoconutCluster: React.FC<{ flipX?: boolean; className?: string }> = ({
  flipX = false,
  className = '',
}) => {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 110 92"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`coco-brown-${uid}`} cx="32%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#a8703f" />
          <stop offset="52%" stopColor="#7a4e28" />
          <stop offset="100%" stopColor="#3c2310" />
        </radialGradient>
        <radialGradient id={`coco-young-${uid}`} cx="30%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#d7dc5e" />
          <stop offset="55%" stopColor="#b5b83a" />
          <stop offset="100%" stopColor="#5e6e1d" />
        </radialGradient>
      </defs>

      <path d="M52 2 C54 14, 52 24, 48 34" stroke="#7a4e28" strokeWidth="4" strokeLinecap="round" />
      <path d="M54 12 C64 20, 72 28, 76 38" stroke="#7a4e28" strokeWidth="3" strokeLinecap="round" />

      <ellipse cx="74" cy="48" rx="19" ry="22" fill={`url(#coco-young-${uid})`} />
      <path d="M68 30 C74 38, 76 52, 72 66" stroke="#0b2416" strokeOpacity="0.18" strokeWidth="1.2" />

      <ellipse cx="34" cy="44" rx="20" ry="23" fill={`url(#coco-brown-${uid})`} />
      <path d="M26 26 C22 38, 22 50, 28 62" stroke="#f5f0df" strokeOpacity="0.16" strokeWidth="1.2" />
      <path d="M36 24 C40 36, 42 50, 38 63" stroke="#0b2416" strokeOpacity="0.22" strokeWidth="1.1" />

      <ellipse cx="56" cy="58" rx="21" ry="24" fill={`url(#coco-young-${uid})`} />
      <path d="M48 38 C45 50, 46 62, 52 76" stroke="#f5f0df" strokeOpacity="0.22" strokeWidth="1.3" />
      <ellipse cx="30" cy="64" rx="15" ry="17" fill={`url(#coco-brown-${uid})`} />
    </svg>
  );
};

const FramePalmSpray: React.FC<{ flipX?: boolean; className?: string }> = ({
  flipX = false,
  className = '',
}) => {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 220 140"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`fp-a-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a8c96a" />
          <stop offset="48%" stopColor="#4f8a3d" />
          <stop offset="100%" stopColor="#0b2416" />
        </linearGradient>
        <linearGradient id={`fp-b-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f8a3d" />
          <stop offset="55%" stopColor="#1f7a6b" />
          <stop offset="100%" stopColor="#0b2416" />
        </linearGradient>
      </defs>

      <path d="M18 128 C52 76, 118 34, 206 14" stroke="#7a4e28" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M46 94 C40 58, 58 32, 88 18 C76 46, 64 70, 46 94 Z" fill={`url(#fp-a-${uid})`} />
      <path d="M76 74 C80 40, 104 18, 136 10 C116 36, 98 56, 76 74 Z" fill={`url(#fp-a-${uid})`} />
      <path d="M110 54 C122 24, 148 12, 180 12 C154 30, 134 44, 110 54 Z" fill={`url(#fp-b-${uid})`} />
      <path d="M144 38 C160 22, 186 18, 212 22 C186 30, 166 35, 144 38 Z" fill={`url(#fp-a-${uid})`} />

      <path d="M58 102 C98 90, 134 94, 166 106 C128 104, 92 104, 58 102 Z" fill={`url(#fp-b-${uid})`} />
      <path d="M88 80 C128 68, 166 70, 196 82 C158 82, 122 82, 88 80 Z" fill={`url(#fp-a-${uid})`} />

      <path d="M48 90 C54 62, 68 38, 86 20" stroke="#f5f0df" strokeOpacity="0.28" strokeWidth="1" />
      <path d="M78 70 C90 44, 110 24, 134 12" stroke="#f5f0df" strokeOpacity="0.26" strokeWidth="1" />
    </svg>
  );
};

const FrameTropicalCluster: React.FC<{ flipX?: boolean; className?: string }> = ({
  flipX = false,
  className = '',
}) => {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 180 260"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`ft-leaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a8c96a" />
          <stop offset="45%" stopColor="#4f8a3d" />
          <stop offset="100%" stopColor="#0b2416" />
        </linearGradient>
        <linearGradient id={`ft-teal-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f8a3d" />
          <stop offset="55%" stopColor="#1f7a6b" />
          <stop offset="100%" stopColor="#0b2416" />
        </linearGradient>
      </defs>

      <path
        d="M156 184 C118 162, 74 134, 38 84 C58 58, 96 52, 132 74 L116 88 L140 96 C156 124, 162 154, 156 184 Z"
        fill={`url(#ft-leaf-${uid})`}
      />
      <path d="M154 182 C114 148, 78 118, 42 86" stroke="#7a4e28" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M122 154 C102 146, 84 144, 68 148 M100 134 C82 126, 66 124, 52 126 M130 148 C138 128, 140 112, 134 96" stroke="#f5f0df" strokeOpacity="0.26" strokeWidth="1" />

      <path d="M166 246 C126 222, 86 204, 38 196" stroke="#7a4e28" strokeWidth="2" strokeLinecap="round" />
      <path d="M130 226 C112 206, 96 198, 78 198 C98 210, 114 218, 130 226 Z" fill={`url(#ft-teal-${uid})`} />
      <path d="M102 212 C84 194, 68 188, 50 188 C68 200, 84 206, 102 212 Z" fill={`url(#ft-leaf-${uid})`} />
      <path d="M144 236 C128 248, 106 252, 88 248 C106 240, 124 238, 144 236 Z" fill="#1f7a6b" />

      <path d="M152 248 C146 228, 140 212, 132 198" stroke="#7a4e28" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="131" cy="196" r="4" fill="#e3b866" />
      <circle cx="120" cy="208" r="3" fill="#f5f0df" />
    </svg>
  );
};

const BottomCornerPlant: React.FC<{ flipX?: boolean; className?: string }> = ({
  flipX = false,
  className = '',
}) => {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 150 96"
      className={className}
      style={flipX ? { transform: 'scaleX(-1)' } : undefined}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bc-g-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a8c96a" />
          <stop offset="55%" stopColor="#4f8a3d" />
          <stop offset="100%" stopColor="#0b2416" />
        </linearGradient>
      </defs>

      <path d="M18 92 C14 60, 8 36, 4 14 C16 36, 22 62, 24 92 Z" fill={`url(#bc-g-${uid})`} />
      <path d="M28 92 C32 58, 40 34, 52 16 C44 42, 38 66, 34 92 Z" fill="#1f7a6b" />
      <path d="M40 92 C52 68, 70 50, 92 42 C72 60, 56 76, 46 92 Z" fill={`url(#bc-g-${uid})`} />
      <path d="M12 92 C28 74, 50 66, 74 68 C52 78, 32 86, 12 92 Z" fill="#0b2416" />

      <path d="M62 92 C68 74, 74 62, 82 50" stroke="#7a4e28" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="83" cy="48" r="3.6" fill="#e3b866" />
      <circle cx="94" cy="58" r="2.8" fill="#f5f0df" />
    </svg>
  );
};

/**
 * Original SVG botanical frame positioned STRICTLY OUTSIDE the centered 16:9 video window
 * using bottom-[calc(100%+4px)], top-[calc(100%+4px)], right-[calc(100%+6px)], left-[calc(100%+6px)]
 * so zero leaves, coconuts, or stems can enter the video at any sway phase.
 */
export const VideoNatureFrame: React.FC<VideoNatureFrameProps> = ({
  reducedMotion,
}) => {
  const swayClass = reducedMotion ? '' : 'vframe-sway';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0"
    >
      {/* Thin natural vine border running cleanly outside the video window */}
      <div className="absolute -inset-[6px] sm:-inset-[8px] md:-inset-[10px] [@media(max-height:500px)]:-inset-[5px]">
        <svg
          viewBox="0 0 1000 580"
          preserveAspectRatio="none"
          className="w-full h-full"
          fill="none"
        >
          <rect
            x="2"
            y="2"
            width="996"
            height="576"
            stroke="#4f8a3d"
            strokeOpacity="0.72"
            strokeWidth="2.2"
          />
          <rect
            x="6"
            y="6"
            width="988"
            height="568"
            stroke="#e3b866"
            strokeOpacity="0.34"
            strokeWidth="1"
            strokeDasharray="18 10 6 10"
          />
        </svg>
      </div>

      {/* TOP-LEFT PALM & COCONUT CLUSTER (strictly above video window) */}
      <div className="absolute bottom-[calc(100%+8px)] -left-2 sm:-left-8 md:-left-20 [@media(max-height:500px)]:-left-3 w-[132px] sm:w-[188px] md:w-[244px] [@media(max-height:500px)]:w-[74px]">
        <div
          className={swayClass}
          style={
            {
              transformOrigin: '15% 92%',
              '--vf-deg': '2.1deg',
              animationDuration: '7.2s',
              animationDelay: '-1.2s',
            } as React.CSSProperties
          }
        >
          <FramePalmSpray className="w-full h-auto" />
        </div>
        <div
          className={`absolute bottom-0 left-2 sm:left-5 w-[56px] sm:w-[76px] md:w-[92px] [@media(max-height:500px)]:w-[34px] ${swayClass}`}
          style={
            {
              transformOrigin: '50% 10%',
              '--vf-deg': '1.3deg',
              animationDuration: '6.4s',
              animationDelay: '-2.5s',
            } as React.CSSProperties
          }
        >
          <CoconutCluster className="w-full h-auto" />
        </div>
      </div>

      {/* TOP-RIGHT PALM & COCONUT CLUSTER (strictly above video window) */}
      <div className="absolute bottom-[calc(100%+8px)] -right-2 sm:-right-8 md:-right-20 [@media(max-height:500px)]:-right-3 w-[132px] sm:w-[188px] md:w-[244px] [@media(max-height:500px)]:w-[74px]">
        <div
          className={swayClass}
          style={
            {
              transformOrigin: '85% 92%',
              '--vf-deg': '2.1deg',
              animationDuration: '8.0s',
              animationDelay: '-3.8s',
            } as React.CSSProperties
          }
        >
          <FramePalmSpray flipX className="w-full h-auto" />
        </div>
        <div
          className={`absolute bottom-0 right-2 sm:right-5 w-[56px] sm:w-[76px] md:w-[92px] [@media(max-height:500px)]:w-[34px] ${swayClass}`}
          style={
            {
              transformOrigin: '50% 10%',
              '--vf-deg': '1.3deg',
              animationDuration: '7.1s',
              animationDelay: '-0.9s',
            } as React.CSSProperties
          }
        >
          <CoconutCluster flipX className="w-full h-auto" />
        </div>
      </div>

      {/* TOP-CENTER VINE SWAG (strictly above video window) */}
      <div
        className={`absolute bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2 w-[160px] sm:w-[250px] md:w-[320px] [@media(max-height:500px)]:hidden ${swayClass}`}
        style={
          {
            transformOrigin: '50% 0%',
            '--vf-deg': '1.6deg',
            animationDuration: '6.5s',
            animationDelay: '-2.1s',
          } as React.CSSProperties
        }
      >
        <svg viewBox="0 0 260 44" className="w-full h-auto" fill="none">
          <path d="M12 10 C80 30, 180 30, 248 10" stroke="#7a4e28" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M44 16 C36 6, 24 6, 18 14 C28 18, 36 18, 44 16 Z" fill="#1f7a6b" />
          <path d="M64 18 C56 8, 42 8, 36 18 C48 22, 56 22, 64 18 Z" fill="#4f8a3d" />
          <path d="M92 22 C84 12, 72 14, 66 22 C76 26, 84 26, 92 22 Z" fill="#0b2416" />
          <path d="M118 24 C112 12, 98 12, 92 22 C102 26, 110 26, 118 24 Z" fill="#a8c96a" />
          <path d="M168 22 C176 10, 190 10, 196 20 C184 24, 176 24, 168 22 Z" fill="#1f7a6b" />
          <path d="M194 20 C202 10, 214 12, 220 20 C210 24, 202 24, 194 20 Z" fill="#a8c96a" />
          <path d="M214 16 C222 6, 234 6, 240 14 C230 18, 222 18, 214 16 Z" fill="#4f8a3d" />
          <circle cx="132" cy="26" r="3.4" fill="#e3b866" />
          <circle cx="144" cy="24" r="2.6" fill="#f5f0df" />
        </svg>
      </div>

      {/* WIDE-SCREEN LEFT & RIGHT TROPICAL CLUSTERS (strictly outside left/right video edges) */}
      <div
        className={`hidden md:block [@media(max-height:500px)]:hidden absolute top-1/2 -translate-y-1/2 right-[calc(100%+12px)] w-[138px] lg:w-[172px] ${swayClass}`}
        style={
          {
            transformOrigin: '96% 75%',
            '--vf-deg': '1.8deg',
            animationDuration: '7.0s',
            animationDelay: '-1.9s',
          } as React.CSSProperties
        }
      >
        <FrameTropicalCluster className="w-full h-auto" />
      </div>

      <div
        className={`hidden md:block [@media(max-height:500px)]:hidden absolute top-1/2 -translate-y-1/2 left-[calc(100%+12px)] w-[138px] lg:w-[172px] ${swayClass}`}
        style={
          {
            transformOrigin: '4% 75%',
            '--vf-deg': '1.8deg',
            animationDuration: '7.8s',
            animationDelay: '-4.2s',
          } as React.CSSProperties
        }
      >
        <FrameTropicalCluster flipX className="w-full h-auto" />
      </div>

      {/* BOTTOM-LEFT & BOTTOM-RIGHT SMALL DETAILS (strictly below video window) */}
      <div
        className={`absolute top-[calc(100%+10px)] left-1 sm:-left-2 md:-left-14 [@media(max-height:500px)]:top-[calc(100%+6px)] [@media(max-height:500px)]:-left-4 w-[98px] sm:w-[126px] md:w-[148px] [@media(max-height:500px)]:w-[54px] ${swayClass}`}
        style={
          {
            transformOrigin: '25% 95%',
            '--vf-deg': '2.2deg',
            animationDuration: '5.4s',
            animationDelay: '-1.4s',
          } as React.CSSProperties
        }
      >
        <BottomCornerPlant className="w-full h-auto" />
      </div>

      <div
        className={`absolute top-[calc(100%+10px)] right-1 sm:-right-2 md:-right-14 [@media(max-height:500px)]:top-[calc(100%+6px)] [@media(max-height:500px)]:-right-4 w-[98px] sm:w-[126px] md:w-[148px] [@media(max-height:500px)]:w-[54px] ${swayClass}`}
        style={
          {
            transformOrigin: '75% 95%',
            '--vf-deg': '2.2deg',
            animationDuration: '6.0s',
            animationDelay: '-3.1s',
          } as React.CSSProperties
        }
      >
        <BottomCornerPlant flipX className="w-full h-auto" />
      </div>
    </div>
  );
};
