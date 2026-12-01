import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion, type MotionValue } from 'motion/react';
import { AUDIO_MODE, MEDIA_PATHS } from '../config/media';
import { handleGlassPointerMove } from '../utils/glassPointer';
import { FadingVideo } from './FadingVideo';
import { MuteIcon, PauseIcon, PlayIcon, ReplayIcon, VolumeIcon } from './Icons';
import { VideoNatureFrame } from './VideoNatureFrame';

interface SceneVideoProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  windowScale: MotionValue<number>;
  windowRadius: MotionValue<string>;
  windowOpacity: MotionValue<number>;
  windowFilter: MotionValue<string>;
  isPlaying: boolean;
  isMuted: boolean;
  preloadMode: 'metadata' | 'auto';
  soundBlocked: boolean;
  needsResume: boolean;
  videoFailed: boolean;
  audioFailed: boolean;
  audioProgress: number;
  onVideoError: () => void;
  onAudioError: () => void;
  onVideoTimeUpdate: (progress: number) => void;
  onPlaySound: () => void;
  onTogglePlayPause: () => void;
  onToggleMute: () => void;
  onReplay: () => void;
}

export const SceneVideo: React.FC<SceneVideoProps> = ({
  sectionRef,
  videoRef,
  audioRef,
  windowScale,
  windowRadius,
  windowOpacity,
  windowFilter,
  isPlaying,
  isMuted,
  preloadMode,
  soundBlocked,
  needsResume,
  videoFailed,
  audioFailed,
  audioProgress,
  onVideoError,
  onAudioError,
  onVideoTimeUpdate,
  onPlaySound,
  onTogglePlayPause,
  onToggleMute,
  onReplay,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [inactive, setInactive] = useState(false);
  const [focusInside, setFocusInside] = useState(false);

  useEffect(() => {
    if (
      !isPlaying ||
      soundBlocked ||
      needsResume ||
      videoFailed ||
      audioFailed ||
      focusInside
    ) {
      setInactive(false);
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setInactive(true);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [isPlaying, soundBlocked, needsResume, videoFailed, audioFailed, focusInside]);

  const wakeControls = () => {
    setInactive(false);
  };

  return (
    <section
      id="scene-4"
      ref={sectionRef}
      aria-label="Talking Tree video"
      onPointerMove={wakeControls}
      onTouchStart={wakeControls}
      className="relative h-[100svh] snap-start flex flex-col items-center justify-between gap-4 px-3 pt-20 pb-4 sm:px-8 sm:pt-24 sm:pb-6 [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:pt-11 [@media(max-height:500px)]:pb-2 overflow-hidden z-20"
    >
      {/* Top spacer reserved for upper botanical frame */}
      <div className="h-2 sm:h-4 [@media(max-height:500px)]:h-1 shrink-0" aria-hidden="true" />

      {/* Centered 16:9 video window with original SVG Nature Frame strictly OUTSIDE */}
      <motion.div
        className="relative my-auto w-[min(68vw,calc((100svh-19rem)*16/9),960px)] max-md:w-[min(calc(100%-16px),calc((100svh-18.5rem)*16/9))] [@media(max-height:500px)]:w-[min(calc(50svh*16/9),70vw)] aspect-video flex items-center justify-center"
        style={
          prefersReducedMotion
            ? { opacity: windowOpacity }
            : {
                scale: windowScale,
                opacity: windowOpacity,
                filter: windowFilter,
              }
        }
      >
        <VideoNatureFrame reducedMotion={prefersReducedMotion} />

        {/* Video window itself: square corners at final position, zero overlay */}
        <motion.div
          className="relative z-10 w-full h-full overflow-hidden bg-[#06150d]"
          style={prefersReducedMotion ? undefined : { borderRadius: windowRadius }}
        >
          {!videoFailed ? (
            <FadingVideo
              videoRef={videoRef}
              isMuted={isMuted || soundBlocked}
              preloadMode={preloadMode}
              onError={onVideoError}
              onTimeUpdate={onVideoTimeUpdate}
              onTogglePlayPause={onTogglePlayPause}
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center px-6"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, #14432a 0%, #06150d 80%)',
              }}
            >
              <div
                role="status"
                className="liquid-glass rounded-full px-6 py-3 text-sm sm:text-base text-[#f5f0df]"
              >
                Video could not be loaded.
              </div>
            </div>
          )}

          {AUDIO_MODE === 'separate' && (
            <audio
              ref={audioRef}
              src={MEDIA_PATHS.audio}
              preload="metadata"
              onError={onAudioError}
            />
          )}
        </motion.div>
      </motion.div>

      {/* Bottom area strictly OUTSIDE and BELOW the video frame */}
      <div
        onFocus={() => setFocusInside(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setFocusInside(false);
          }
        }}
        className={`relative z-30 flex flex-col [@media(max-height:500px)]:flex-row items-center justify-center gap-2 w-max max-w-[calc(100vw-1.5rem)] pb-[env(safe-area-inset-bottom)] transition-opacity duration-300 ${
          inactive ? 'opacity-35 hover:opacity-100' : 'opacity-100'
        }`}
      >
        {audioFailed && (
          <div
            role="status"
            className="liquid-glass rounded-full px-5 py-2 text-sm text-[#f5f0df]"
          >
            Audio could not be loaded.
          </div>
        )}

        {(soundBlocked || needsResume) && (
          <button
            type="button"
            onClick={onPlaySound}
            onPointerMove={handleGlassPointerMove}
            className="liquid-glass-strong glass-interactive focus-ring-gold rounded-full min-h-[48px] px-6 py-2 text-sm sm:text-base font-medium flex items-center gap-2 cursor-pointer"
          >
            <VolumeIcon className="w-4 h-4 text-[#e3b866]" />
            <span>{needsResume ? 'Resume sound' : 'Play sound'}</span>
          </button>
        )}

        <nav
          aria-label="Video and audio controls"
          onPointerMove={handleGlassPointerMove}
          className="liquid-glass rounded-full px-2.5 sm:px-3 pt-1 pb-1.5 flex flex-col items-center gap-1"
        >
          <div className="flex items-center justify-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={onTogglePlayPause}
              aria-pressed={!isPlaying}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="glass-interactive focus-ring-gold rounded-full min-h-[48px] min-w-[48px] px-3.5 sm:px-4 py-2 text-sm font-medium text-[#f5f0df] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#cfebd3]/10"
            >
              {isPlaying ? (
                <>
                  <PauseIcon className="w-4 h-4" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <PlayIcon className="w-4 h-4" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={isMuted}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="glass-interactive focus-ring-gold rounded-full min-h-[48px] min-w-[48px] px-3.5 sm:px-4 py-2 text-sm font-medium text-[#f5f0df] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#cfebd3]/10"
            >
              {isMuted ? (
                <>
                  <MuteIcon className="w-4 h-4 text-[#e3b866]" />
                  <span>Unmute</span>
                </>
              ) : (
                <>
                  <VolumeIcon className="w-4 h-4" />
                  <span>Mute</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReplay}
              aria-label="Replay"
              className="glass-interactive focus-ring-gold rounded-full min-h-[48px] min-w-[48px] px-3.5 sm:px-4 py-2 text-sm font-medium text-[#f5f0df] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#cfebd3]/10"
            >
              <ReplayIcon className="w-4 h-4" />
              <span>Replay</span>
            </button>
          </div>

          <div
            aria-hidden="true"
            className="w-[82%] h-[3px] rounded-full bg-[#cfebd3]/25 overflow-hidden"
          >
            <div
              className="h-full bg-[#e3b866] transition-[width] duration-150 ease-linear"
              style={{ width: `${Math.round(audioProgress * 100)}%` }}
            />
          </div>
        </nav>
      </div>
    </section>
  );
};
