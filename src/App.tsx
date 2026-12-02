import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { Atmosphere } from './components/Atmosphere';
import { IntroProgress } from './components/IntroProgress';
import { NaturalStone } from './components/NaturalStone';
import { PlantFrame } from './components/PlantFrame';
import { SceneIntro1 } from './components/SceneIntro1';
import { SceneIntro2 } from './components/SceneIntro2';
import { SceneIntro3 } from './components/SceneIntro3';
import { SceneVideo } from './components/SceneVideo';
import { AUDIO_MODE, PLANT_LAYER_CONFIG } from './config/media';
import { useQualityTier } from './utils/useQualityTier';

export const App: React.FC = () => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const videoSectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [activeScene, setActiveScene] = useState<1 | 2 | 3 | 4>(1);
  const [stoneActive, setStoneActive] = useState(true);
  const qualityTier = useQualityTier(prefersReducedMotion, stoneActive);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [soundBlocked, setSoundBlocked] = useState(false);
  const [needsResume, setNeedsResume] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  const AUDIO_DELAY_SECONDS = 8.2;
  const LOOP_TRIM_START_SECONDS = 6;
  const audioFinishedRef = useRef(false);
  const audioStartedRef = useRef(false);
  const videoPassCountRef = useRef(0);
  const hasStartedUnmutedRef = useRef(false);
  const audioUnlockedRef = useRef(false);
  const isMutedRef = useRef(false);
  const inVideoSceneRef = useRef(false);
  const wasPlayingBeforeLeaveRef = useRef(false);
  const autoTimersRef = useRef<number[]>([]);
  const autoCancelledRef = useRef(false);
  const highestAutoStageRef = useRef<1 | 2 | 3 | 4>(1);

  useEffect(() => {
    audioUnlockedRef.current = audioUnlocked;
  }, [audioUnlocked]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Restore smooth scroll & snap after initial Scene 1 reset, and ensure reload/bfcache starts at Scene 1
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const resetToScene1 = () => {
      const html = document.documentElement;
      html.style.scrollBehavior = 'auto';
      html.style.scrollSnapType = 'none';
      if (window.location.hash) {
        window.history.replaceState(
          null,
          '',
          window.location.pathname + window.location.search
        );
      }
      window.scrollTo(0, 0);
      setActiveScene(1);
      setStoneActive(true);
      highestAutoStageRef.current = 1;
      autoCancelledRef.current = false;
      window.requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        html.style.scrollBehavior = '';
        html.style.scrollSnapType = '';
      });
    };

    resetToScene1();

    const handleBeforeUnload = () => {
      document.documentElement.style.scrollBehavior = 'auto';
      document.documentElement.style.scrollSnapType = 'none';
      window.scrollTo(0, 0);
    };
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        resetToScene1();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('hashchange', resetToScene1);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('hashchange', resetToScene1);
    };
  }, []);

  const clearAutoTimers = useCallback(() => {
    autoTimersRef.current.forEach((id) => window.clearTimeout(id));
    autoTimersRef.current = [];
  }, []);

  const cancelAutoAdvance = useCallback(() => {
    autoCancelledRef.current = true;
    clearAutoTimers();
  }, [clearAutoTimers]);

  const { scrollYProgress } = useScroll();

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setStoneActive(latest < 0.92);
    if (latest < 0.18) {
      setActiveScene(1);
    } else if (latest < 0.5) {
      setActiveScene(2);
    } else if (latest < 0.84) {
      setActiveScene(3);
    } else {
      setActiveScene(4);
    }
  });

  // Normalized per-transition scroll progress across 4 scenes (0 -> 0.333 -> 0.667 -> 1)
  const t12 = useTransform(scrollYProgress, [0, 0.333], [0, 1]);
  const t34 = useTransform(scrollYProgress, [0.667, 1], [0, 1]);

  // Intro 1 (Logo zoom-out) -> Intro 2 exit
  const intro1Y = useTransform(t12, [0, 0.55], [0, -80]);
  const intro1Scale = useTransform(t12, [0, 0.55], [1, 0.9]);
  const intro1Opacity = useTransform(t12, [0, 0.5], [1, 0]);
  const intro1Filter = useTransform(t12, [0, 0.5], ['blur(0px)', 'blur(8px)']);

  // Intro 2 (College Mask Rise) focus & exit
  const intro2Y = useTransform(
    scrollYProgress,
    [0.14, 0.333, 0.54],
    [40, 0, -80]
  );
  const intro2Scale = useTransform(
    scrollYProgress,
    [0.14, 0.333, 0.54],
    [0.95, 1, 0.92]
  );
  const intro2Opacity = useTransform(
    scrollYProgress,
    [0.14, 0.28, 0.38, 0.52],
    [0, 1, 1, 0]
  );
  const intro2Filter = useTransform(
    scrollYProgress,
    [0.14, 0.28, 0.38, 0.52],
    ['blur(8px)', 'blur(0px)', 'blur(0px)', 'blur(8px)']
  );

  // Intro 3 (Department Scramble Decode + Presents) focus & exit
  const intro3Scale = useTransform(
    scrollYProgress,
    [0.46, 0.667, 0.82],
    [0.96, 1, 1.06]
  );
  const intro3Opacity = useTransform(
    scrollYProgress,
    [0.46, 0.6, 0.68, 0.81],
    [0, 1, 1, 0]
  );
  const intro3Filter = useTransform(
    scrollYProgress,
    [0.46, 0.6, 0.68, 0.81],
    ['blur(8px)', 'blur(0px)', 'blur(0px)', 'blur(8px)']
  );

  // Stone depth motion across 3 intros -> gliding down out before Video
  const stoneY = useTransform(
    scrollYProgress,
    [0, 0.333, 0.667, 0.9],
    ['2vh', '10vh', '14vh', '108vh']
  );
  const stoneScale = useTransform(
    scrollYProgress,
    [0, 0.333, 0.667, 0.9],
    [1, 0.92, 0.86, 0.68]
  );
  const stoneOpacity = useTransform(
    scrollYProgress,
    [0, 0.68, 0.89],
    [1, 0.86, 0]
  );

  // Intro-only effects, intro plants, blur, and tint fade completely before Scene 4 Video
  const introAtmosphereOpacity = useTransform(t34, [0.4, 0.85], [1, 0]);
  const introPlantsOpacity = useTransform(t34, [0.45, 0.86], [1, 0]);
  // Scene 2 & 3 Campus Background + Butterfly active through Scenes 2-3; Scene 3 Sunlit tint peaks at 0.667
  const intro2Warmth = useTransform(scrollYProgress, [0.12, 0.30, 0.68, 0.82], [0, 1, 1, 0.35]);
  const intro3Sunlit = useTransform(scrollYProgress, [0.46, 0.64], [0, 1]);

  // Plant depth parallax (0.3x, 0.6x, 1x relative to front-layer travel)
  const frontTravel = -52;
  const plantsBackY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, frontTravel * PLANT_LAYER_CONFIG.back.scrollMultiplier]
  );
  const plantsMidY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, frontTravel * PLANT_LAYER_CONFIG.middle.scrollMultiplier]
  );
  const plantsFrontY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, frontTravel * PLANT_LAYER_CONFIG.front.scrollMultiplier]
  );

  // Staged leaf curtain opening during Intro 3 -> Video (t34: 0.1..0.8)
  const curtainTopY = useTransform(t34, [0.15, 0.78], ['0%', '-72%']);
  const curtainFrontLeftX = useTransform(
    scrollYProgress,
    [0, 0.667, 0.7, 0.86],
    ['0%', '-6%', '-6%', '-82%']
  );
  const curtainFrontRightX = useTransform(
    scrollYProgress,
    [0, 0.667, 0.7, 0.86],
    ['0%', '6%', '6%', '82%']
  );
  const curtainMidLeftX = useTransform(
    scrollYProgress,
    [0, 0.667, 0.74, 0.9],
    ['0%', '-5%', '-5%', '-76%']
  );
  const curtainMidRightX = useTransform(
    scrollYProgress,
    [0, 0.667, 0.74, 0.9],
    ['0%', '5%', '5%', '76%']
  );
  const curtainBackLeftX = useTransform(
    scrollYProgress,
    [0, 0.667, 0.78, 0.94],
    ['0%', '-4%', '-4%', '-70%']
  );
  const curtainBackRightX = useTransform(
    scrollYProgress,
    [0, 0.667, 0.78, 0.94],
    ['0%', '4%', '4%', '70%']
  );
  const curtainOpacity = useTransform(t34, [0.1, 0.85], [1, 0.25]);

  // Video grows from smaller rounded window (28px) to square-cornered centered 16:9 window
  const videoScale = useTransform(t34, [0.15, 0.85], [0.82, 1]);
  const videoRadius = useTransform(t34, [0.15, 0.85], ['28px', '0px']);
  const videoOpacity = useTransform(t34, [0.08, 0.75], [0.3, 1]);
  const videoFilter = useTransform(
    t34,
    [0.15, 0.85],
    ['blur(6px)', 'blur(0px)']
  );

  const unlockMediaSilently = useCallback(() => {
    audioUnlockedRef.current = true;
    setAudioUnlocked(true);
    const target: HTMLMediaElement | null =
      AUDIO_MODE === 'separate' ? audioRef.current : videoRef.current;
    if (!target) return;

    const prevMuted = target.muted;
    target.muted = true;
    target
      .play()
      .then(() => {
        if (AUDIO_MODE === 'separate') {
          if (!audioStartedRef.current) {
            target.pause();
            target.currentTime = 0;
          }
        } else if (!inVideoSceneRef.current && highestAutoStageRef.current < 4) {
          target.pause();
          target.currentTime = 0;
        }
        target.muted = prevMuted;
      })
      .catch(() => {
        target.muted = prevMuted;
      });
  }, []);

  const scrollToScene = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Cancel automatic advancement only if user manually scrolls or uses navigation keys
  useEffect(() => {
    if (prefersReducedMotion || autoCancelledRef.current) return undefined;

    const cancelOnUserScroll = () => {
      cancelAutoAdvance();
    };
    const cancelOnKey = (e: KeyboardEvent) => {
      if (
        ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(
          e.key
        )
      ) {
        cancelAutoAdvance();
      }
    };

    window.addEventListener('wheel', cancelOnUserScroll, { passive: true, once: true });
    window.addEventListener('touchmove', cancelOnUserScroll, { passive: true, once: true });
    window.addEventListener('keydown', cancelOnKey, { passive: true, once: true });

    return () => {
      clearAutoTimers();
      window.removeEventListener('wheel', cancelOnUserScroll);
      window.removeEventListener('touchmove', cancelOnUserScroll);
      window.removeEventListener('keydown', cancelOnKey);
    };
  }, [cancelAutoAdvance, clearAutoTimers, prefersReducedMotion]);

  // Chain each scene automatically only after the previous section's animation completes
  const scheduleNextScene = useCallback(
    (nextScene: 2 | 3 | 4, holdMs: number) => {
      if (
        prefersReducedMotion ||
        autoCancelledRef.current ||
        highestAutoStageRef.current >= nextScene
      ) {
        return;
      }

      const timer = window.setTimeout(() => {
        if (autoCancelledRef.current || highestAutoStageRef.current >= nextScene) {
          return;
        }
        highestAutoStageRef.current = nextScene;
        scrollToScene(`scene-${nextScene}`);
      }, holdMs);

      autoTimersRef.current.push(timer);
    },
    [prefersReducedMotion, scrollToScene]
  );

  const handleIntro1Complete = useCallback(() => {
    scheduleNextScene(2, 450);
  }, [scheduleNextScene]);

  const handleIntro2Complete = useCallback(() => {
    scheduleNextScene(3, 850);
  }, [scheduleNextScene]);

  const handleIntro3Complete = useCallback(() => {
    scheduleNextScene(4, 900);
  }, [scheduleNextScene]);

  const handleSkipIntro = useCallback(() => {
    cancelAutoAdvance();
    highestAutoStageRef.current = 4;
    unlockMediaSilently();
    scrollToScene('scene-4');
  }, [cancelAutoAdvance, scrollToScene, unlockMediaSilently]);

  const startVideoLandingPlayback = useCallback(async () => {
    const video = videoRef.current;
    const audio = audioRef.current;
    const mutedPref = isMutedRef.current;
    const unlockedPref = audioUnlockedRef.current;

    if (AUDIO_MODE === 'separate') {
      if (video) {
        video.muted = true;
        video.loop = false;
        try {
          await video.play();
          setIsPlaying(true);
          setNeedsResume(false);
        } catch {
          setIsPlaying(false);
        }
      }
      if (audio && !audioFinishedRef.current) {
        if (!unlockedPref && !mutedPref) {
          setSoundBlocked(true);
        } else {
          setSoundBlocked(false);
          if (video && video.currentTime >= AUDIO_DELAY_SECONDS && !audioStartedRef.current) {
            audioStartedRef.current = true;
            audio.muted = mutedPref;
            try {
              await audio.play();
              hasStartedUnmutedRef.current = !mutedPref;
            } catch {
              audioStartedRef.current = false;
              setSoundBlocked(true);
            }
          }
        }
      }
      return;
    }

    if (!video) return;
    const shouldMute = mutedPref || audioFinishedRef.current || !unlockedPref;
    video.muted = shouldMute;
    video.loop = audioFinishedRef.current;

    try {
      await video.play();
      setIsPlaying(true);
      setNeedsResume(false);
      if (!unlockedPref && !mutedPref && !audioFinishedRef.current) {
        setSoundBlocked(true);
      } else {
        setSoundBlocked(false);
        if (!shouldMute) {
          hasStartedUnmutedRef.current = true;
        }
      }
    } catch {
      video.muted = true;
      try {
        await video.play();
        setIsPlaying(true);
        setSoundBlocked(true);
      } catch {
        setIsPlaying(false);
        setSoundBlocked(true);
      }
    }
  }, []);

  const pauseVideoLandingPlayback = useCallback(() => {
    const video = videoRef.current;
    const audio = audioRef.current;
    const currentlyPlaying =
      AUDIO_MODE === 'separate'
        ? Boolean(audio && !audio.paused)
        : Boolean(video && !video.paused);

    wasPlayingBeforeLeaveRef.current = currentlyPlaying;
    if (video && !video.paused) video.pause();
    if (AUDIO_MODE === 'separate' && audio && !audio.paused) audio.pause();
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    const section = videoSectionRef.current;
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!section || !video) return;

    const handleVideoEnded = () => {
      if (AUDIO_MODE === 'separate') {
        videoPassCountRef.current += 1;
        video.loop = false;
        video.currentTime = LOOP_TRIM_START_SECONDS;
        void video.play().catch(() => {});
        return;
      }

      if (AUDIO_MODE === 'video' && !audioFinishedRef.current) {
        audioFinishedRef.current = true;
        setAudioProgress(1);
        video.muted = true;
        video.loop = true;
        video.currentTime = 0;
        void video.play().catch(() => {});
      }
    };

    const handleAudioEnded = () => {
      audioFinishedRef.current = true;
      setAudioProgress(1);
    };

    const handleAudioTime = () => {
      if (audio && audio.duration > 0) {
        setAudioProgress(Math.min(1, audio.currentTime / audio.duration));
      }
    };

    const handleMediaPlay = () => {
      setIsPlaying(true);
    };

    const handleMediaPause = () => {
      if (video.ended) return;
      setIsPlaying(false);
    };

    video.addEventListener('ended', handleVideoEnded);
    video.addEventListener('play', handleMediaPlay);
    video.addEventListener('playing', handleMediaPlay);
    video.addEventListener('pause', handleMediaPause);
    audio?.addEventListener('ended', handleAudioEnded);
    audio?.addEventListener('timeupdate', handleAudioTime);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.intersectionRatio >= 0.6) {
          if (!inVideoSceneRef.current) {
            inVideoSceneRef.current = true;
            if (!prefersReducedMotion) {
              void startVideoLandingPlayback();
            }
          }
        } else if (inVideoSceneRef.current) {
          inVideoSceneRef.current = false;
          pauseVideoLandingPlayback();
        }
      },
      { threshold: [0, 0.6, 0.9] }
    );

    observer.observe(section);
    return () => {
      observer.disconnect();
      video.removeEventListener('ended', handleVideoEnded);
      video.removeEventListener('play', handleMediaPlay);
      video.removeEventListener('playing', handleMediaPlay);
      video.removeEventListener('pause', handleMediaPause);
      audio?.removeEventListener('play', handleMediaPlay);
      audio?.removeEventListener('playing', handleMediaPlay);
      audio?.removeEventListener('pause', handleMediaPause);
      audio?.removeEventListener('ended', handleAudioEnded);
      audio?.removeEventListener('timeupdate', handleAudioTime);
    };
  }, [pauseVideoLandingPlayback, prefersReducedMotion, startVideoLandingPlayback]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        pauseVideoLandingPlayback();
      } else if (inVideoSceneRef.current && wasPlayingBeforeLeaveRef.current) {
        wasPlayingBeforeLeaveRef.current = false;
        const target =
          AUDIO_MODE === 'separate' ? audioRef.current : videoRef.current;
        if (AUDIO_MODE === 'separate') {
          void videoRef.current?.play().catch(() => {});
        }
        target
          ?.play()
          .then(() => {
            setIsPlaying(true);
            setNeedsResume(false);
          })
          .catch(() => {
            setNeedsResume(true);
          });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [pauseVideoLandingPlayback]);

  const startDelayedAudioIfReady = useCallback(() => {
    if (AUDIO_MODE !== 'separate') return;
    const video = videoRef.current;
    const audio = audioRef.current;
    if (
      !video ||
      !audio ||
      video.paused ||
      audioFinishedRef.current ||
      audioStartedRef.current ||
      video.currentTime < AUDIO_DELAY_SECONDS
    ) {
      return;
    }

    audioStartedRef.current = true;
    const targetAudioTime = Math.max(0, video.currentTime - AUDIO_DELAY_SECONDS);
    if (Math.abs(audio.currentTime - targetAudioTime) > 0.05) {
      audio.currentTime = targetAudioTime;
    }
    audio.muted = isMutedRef.current;
    audio
      .play()
      .then(() => {
        if (!isMutedRef.current) {
          hasStartedUnmutedRef.current = true;
        }
        setAudioFailed(false);
        setSoundBlocked(false);
      })
      .catch(() => {
        audioStartedRef.current = false;
        if (audio.error) {
          setAudioFailed(true);
        } else {
          setSoundBlocked(true);
        }
      });
  }, []);

  useEffect(() => {
    if (AUDIO_MODE !== 'separate') return undefined;
    let rafId = 0;
    const tick = () => {
      startDelayedAudioIfReady();
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [startDelayedAudioIfReady]);

  const handleVideoTimeUpdate = useCallback((progress: number) => {
    if (AUDIO_MODE === 'video' && !audioFinishedRef.current) {
      setAudioProgress(progress);
      return;
    }

    startDelayedAudioIfReady();
  }, [startDelayedAudioIfReady]);

  const handlePlaySound = async () => {
    const video = videoRef.current;
    const audio = audioRef.current;
    const shouldRestartFromZero =
      !hasStartedUnmutedRef.current || audioFinishedRef.current;

    setAudioUnlocked(true);
    setIsMuted(false);
    setSoundBlocked(false);
    setNeedsResume(false);

    if (AUDIO_MODE === 'separate') {
      audioUnlockedRef.current = true;
      if (shouldRestartFromZero) {
        audioFinishedRef.current = false;
        audioStartedRef.current = false;
        videoPassCountRef.current = 0;
        setAudioProgress(0);
        if (video) video.currentTime = 0;
        if (audio) {
          audio.pause();
          audio.currentTime = 0;
        }
      }
      if (video && video.paused) {
        void video.play().catch(() => {});
      }
      if (audio) {
        audio.muted = false;
        if (video && video.currentTime >= AUDIO_DELAY_SECONDS) {
          audioStartedRef.current = true;
          try {
            await audio.play();
            hasStartedUnmutedRef.current = true;
            setIsPlaying(true);
            setAudioFailed(false);
          } catch {
            audioStartedRef.current = false;
            if (audio.error) {
              setAudioFailed(true);
            } else {
              setSoundBlocked(true);
            }
          }
        } else {
          // Unlock audio silently on user gesture so it plays automatically at 9.5s
          audio
            .play()
            .then(() => {
              if (!audioStartedRef.current) {
                audio.pause();
                audio.currentTime = 0;
              }
              hasStartedUnmutedRef.current = true;
            })
            .catch(() => {});
          setIsPlaying(true);
        }
      }
      return;
    }

    if (!video) return;
    if (shouldRestartFromZero) {
      audioFinishedRef.current = false;
      setAudioProgress(0);
      video.currentTime = 0;
    }
    video.loop = false;
    video.muted = false;
    try {
      await video.play();
      hasStartedUnmutedRef.current = true;
      setIsPlaying(true);
    } catch {
      setSoundBlocked(true);
    }
  };

  const handleTogglePlayPause = async () => {
    const video = videoRef.current;
    const audio = audioRef.current;

    if (AUDIO_MODE === 'separate') {
      if (!audio) return;
      const mediaPlaying = !audio.paused || Boolean(video && !video.paused);
      if (mediaPlaying) {
        audio.pause();
        video?.pause();
        setIsPlaying(false);
      } else {
        audioUnlockedRef.current = true;
        setAudioUnlocked(true);
        if (video) {
          video.muted = true;
          video.loop = false;
          void video.play().catch(() => {});
        }
        setIsPlaying(true);
        setSoundBlocked(false);
        setNeedsResume(false);
        if (audioFinishedRef.current || !audioStartedRef.current) {
          return;
        }
        audio.muted = isMuted;
        try {
          await audio.play();
          hasStartedUnmutedRef.current = true;
          setAudioFailed(false);
        } catch {
          if (audio.error) {
            setAudioFailed(true);
          } else {
            setSoundBlocked(true);
          }
        }
      }
      return;
    }

    if (!video) return;
    if (!video.paused) {
      video.pause();
      setIsPlaying(false);
    } else {
      audioUnlockedRef.current = true;
      setAudioUnlocked(true);
      video.muted = isMuted || audioFinishedRef.current;
      video.loop = audioFinishedRef.current;
      try {
        await video.play();
        setIsPlaying(true);
        setSoundBlocked(false);
        setNeedsResume(false);
      } catch {
        video.muted = true;
        try {
          await video.play();
          setIsPlaying(true);
          setSoundBlocked(true);
          setNeedsResume(false);
        } catch {
          setIsPlaying(false);
          setSoundBlocked(true);
        }
      }
    }
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (AUDIO_MODE === 'separate') {
      if (audioRef.current) audioRef.current.muted = next;
    } else if (videoRef.current && !audioFinishedRef.current) {
      videoRef.current.muted = next;
    }
    if (!next) setSoundBlocked(false);
  };

  const handleReplay = async () => {
    const video = videoRef.current;
    const audio = audioRef.current;
    audioFinishedRef.current = false;
    setAudioUnlocked(true);
    setSoundBlocked(false);
    setNeedsResume(false);
    setAudioProgress(0);

    if (AUDIO_MODE === 'separate') {
      audioStartedRef.current = false;
      videoPassCountRef.current = 0;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = isMuted;
      }
      if (video) {
        video.muted = true;
        video.loop = false;
        video.currentTime = 0;
        void video.play().catch(() => {});
      }
      setIsPlaying(true);
      return;
    }

    if (!video) return;
    video.loop = false;
    video.currentTime = 0;
    video.muted = isMuted;
    hasStartedUnmutedRef.current = !isMuted;
    try {
      await video.play();
      setIsPlaying(true);
    } catch {
      setSoundBlocked(true);
    }
  };

  return (
    <div className="relative bg-[#06150d] text-[#f5f0df]">
      {/* Z-0: Dawn -> Morning scroll cross-fade + Intro-only Nature Effects */}
      <Atmosphere
        activeScene={activeScene}
        introOpacity={introAtmosphereOpacity}
        intro2Warmth={intro2Warmth}
        intro3Sunlit={intro3Sunlit}
        qualityTier={qualityTier}
      />

      {/* Z-10: Rotating 3D Natural Stone pedestal */}
      <motion.div
        className="fixed inset-x-0 bottom-[74px] sm:bottom-[58px] md:bottom-0 [@media(max-height:500px)]:bottom-1 h-[36svh] sm:h-[46svh] md:h-[58svh] [@media(max-height:500px)]:h-[29svh] flex items-center justify-center pointer-events-none z-10 px-2"
        style={
          prefersReducedMotion
            ? { opacity: stoneOpacity }
            : { y: stoneY, scale: stoneScale, opacity: stoneOpacity }
        }
        aria-hidden="true"
      >
        <div className="w-[min(92vw,640px)] h-full">
          <NaturalStone
            active={stoneActive}
            reducedMotion={prefersReducedMotion}
          />
        </div>
      </motion.div>

      {/* Z-15: 3-Layer SVG Plant Artwork & Staged Curtain (fades out before Video Landing) */}
      <PlantFrame
        activeScene={activeScene}
        qualityTier={qualityTier}
        introPlantsOpacity={introPlantsOpacity}
        backY={plantsBackY}
        midY={plantsMidY}
        frontY={plantsFrontY}
        curtainTopY={curtainTopY}
        curtainFrontLeftX={curtainFrontLeftX}
        curtainFrontRightX={curtainFrontRightX}
        curtainMidLeftX={curtainMidLeftX}
        curtainMidRightX={curtainMidRightX}
        curtainBackLeftX={curtainBackLeftX}
        curtainBackRightX={curtainBackRightX}
        curtainOpacity={curtainOpacity}
      />

      {/* Z-30: Three-leaf progress indicator across the 3 Intro scenes */}
      <IntroProgress activeScene={activeScene} />

      {/* Scrollable 4-scene content (3 Intros + Video Landing) */}
      <main className="relative">
        <SceneIntro1
          onComplete={handleIntro1Complete}
          onSkipIntro={handleSkipIntro}
          contentY={intro1Y}
          contentScale={intro1Scale}
          contentOpacity={intro1Opacity}
          contentFilter={intro1Filter}
        />

        <SceneIntro2
          onComplete={handleIntro2Complete}
          onSkipIntro={handleSkipIntro}
          contentY={intro2Y}
          contentScale={intro2Scale}
          contentOpacity={intro2Opacity}
          contentFilter={intro2Filter}
        />

        <SceneIntro3
          onComplete={handleIntro3Complete}
          onSkipIntro={handleSkipIntro}
          contentScale={intro3Scale}
          contentOpacity={intro3Opacity}
          contentFilter={intro3Filter}
        />

        <SceneVideo
          sectionRef={videoSectionRef}
          videoRef={videoRef}
          audioRef={audioRef}
          windowScale={videoScale}
          windowRadius={videoRadius}
          windowOpacity={videoOpacity}
          windowFilter={videoFilter}
          isPlaying={isPlaying}
          isMuted={isMuted}
          preloadMode="auto"
          soundBlocked={soundBlocked}
          needsResume={needsResume}
          videoFailed={videoFailed}
          audioFailed={audioFailed}
          audioProgress={audioProgress}
          onVideoError={() => setVideoFailed(true)}
          onAudioError={() => setAudioFailed(true)}
          onVideoTimeUpdate={handleVideoTimeUpdate}
          onPlaySound={handlePlaySound}
          onTogglePlayPause={handleTogglePlayPause}
          onToggleMute={handleToggleMute}
          onReplay={handleReplay}
        />
      </main>
    </div>
  );
};

export default App;
