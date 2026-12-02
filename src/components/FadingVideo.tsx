import React, { useEffect, useRef, useState } from 'react';
import { AUDIO_MODE, MEDIA_PATHS } from '../config/media';

interface FadingVideoProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isMuted: boolean;
  preloadMode: 'metadata' | 'auto';
  onError: () => void;
  onTimeUpdate: (progress: number) => void;
  onTogglePlayPause?: () => void;
}

/**
 * Pure 16:9 object-contain video with zero overlay, zero crop, and square corners.
 * Fades in over 500ms when ready and bridges the loop boundary over 400ms
 * using a captured poster frame canvas so looping never flashes to black.
 */
export const FadingVideo: React.FC<FadingVideoProps> = ({
  videoRef,
  isMuted,
  preloadMode,
  onError,
  onTimeUpdate,
  onTogglePlayPause,
}) => {
  const posterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);
  const [loopFading, setLoopFading] = useState(false);
  const posterCapturedRef = useRef(false);

  const captureFirstFrame = () => {
    const video = videoRef.current;
    const canvas = posterCanvasRef.current;
    if (!video || !canvas || posterCapturedRef.current) return;
    if (video.videoWidth === 0 || video.videoHeight === 0) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      posterCapturedRef.current = true;
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedData = () => {
      setReady(true);
      captureFirstFrame();
    };

    if (video.readyState >= 2) {
      handleLoadedData();
    }

    const handleTime = () => {
      if (video.duration > 0) {
        onTimeUpdate(Math.min(1, video.currentTime / video.duration));
      }

      if (!posterCapturedRef.current && video.currentTime > 0.05) {
        captureFirstFrame();
      }

      if (
        video.loop &&
        video.duration > 1 &&
        video.duration - video.currentTime <= 0.42
      ) {
        setLoopFading(true);
      } else if (loopFading && video.currentTime < 0.5) {
        setLoopFading(false);
      }
    };

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('canplay', handleLoadedData);
    video.addEventListener('playing', handleLoadedData);
    video.addEventListener('timeupdate', handleTime);

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('canplay', handleLoadedData);
      video.removeEventListener('playing', handleLoadedData);
      video.removeEventListener('timeupdate', handleTime);
    };
  }, [loopFading, onTimeUpdate, videoRef]);

  return (
    <div
      className="relative w-full h-full bg-[#06150d] select-none"
      style={{ WebkitTouchCallout: 'none' }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas
        ref={posterCanvasRef}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-[400ms] ease-out ${
          loopFading ? 'opacity-100 z-10' : 'opacity-0 z-0'
        }`}
      />

      {!ready && (
        <div
          aria-live="polite"
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <span className="liquid-glass rounded-full px-5 py-2 text-xs sm:text-sm text-[#f5f0df]/85 tracking-wide">
            Loading video…
          </span>
        </div>
      )}

      <video
        ref={videoRef}
        className={`absolute inset-0 w-full h-full object-contain cursor-pointer transition-opacity duration-[500ms] ease-out ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
        src={MEDIA_PATHS.video}
        playsInline
        preload={preloadMode}
        muted={AUDIO_MODE === 'separate' ? true : isMuted}
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
        disableRemotePlayback
        onClick={onTogglePlayPause}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        onError={onError}
      />
    </div>
  );
};
