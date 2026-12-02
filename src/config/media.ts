export type AudioMode = 'video' | 'separate';

export const MEDIA_PATHS = {
  logo: './media/logo.jpg',
  campusBg: './media/campus-bg.jpg',
  campusBgMobile: './media/campus-bg-mobile.jpg',
  video: './media/tree.mp4',
  /** Used only when AUDIO_MODE is set to 'separate'. */
  audio: './media/audio.mp3',
} as const;

export const AUDIO_MODE: AudioMode = 'separate';

export const STONE_CONFIG = {
  /** Base Y-axis rotation speed in radians/sec. */
  rotationSpeed: 0.16,
  /** Soft vertical float amplitude (~6px total peak-to-trough). */
  floatAmplitude: 0.028,
} as const;

export const PLANT_LAYER_CONFIG = {
  back: {
    staticBlurPx: 3,
    opacity: 0.55,
    scrollMultiplier: 0.3,
    pointerRangePx: 4,
  },
  middle: {
    staticBlurPx: 1,
    opacity: 0.8,
    scrollMultiplier: 0.6,
    pointerRangePx: 8,
  },
  front: {
    staticBlurPx: 0,
    opacity: 1,
    scrollMultiplier: 1,
    pointerRangePx: 14,
  },
} as const;
