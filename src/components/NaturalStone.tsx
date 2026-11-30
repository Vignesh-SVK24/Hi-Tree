import React, {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

const NaturalStoneScene = lazy(() => import('./NaturalStoneScene'));

interface NaturalStoneProps {
  active: boolean;
  reducedMotion: boolean;
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

const StoneFallbackSvg: React.FC = () => (
  <svg
    viewBox="0 0 420 230"
    className="w-full h-full max-w-[300px] sm:max-w-[440px] mx-auto drop-shadow-[0_24px_34px_rgba(0,0,0,0.65)]"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="stoneShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#030a06" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#030a06" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="boulderBody" x1="15%" y1="5%" x2="80%" y2="95%">
        <stop offset="0%" stopColor="#7a9a4a" />
        <stop offset="32%" stopColor="#5e7f33" />
        <stop offset="56%" stopColor="#8f8b7a" />
        <stop offset="100%" stopColor="#4f574b" />
      </linearGradient>
    </defs>
    <ellipse cx="210" cy="198" rx="168" ry="22" fill="url(#stoneShadow)" />
    <path
      d="M72 172 C58 140, 62 96, 86 68 C112 38, 165 28, 224 30 C282 32, 336 52, 354 96 C366 126, 356 164, 332 178 C295 196, 118 194, 72 172 Z"
      fill="url(#boulderBody)"
    />
    <path
      d="M84 74 C122 44, 286 38, 340 82 C308 98, 260 88, 212 94 C156 102, 112 92, 84 74 Z"
      fill="#7ea93e"
      opacity="0.78"
    />
    <ellipse cx="148" cy="194" rx="11" ry="7" fill="#777c70" />
    <ellipse cx="264" cy="192" rx="13" ry="8" fill="#9a9b8f" />
    <ellipse cx="304" cy="196" rx="8" ry="5" fill="#8b9084" />
  </svg>
);

export const NaturalStone: React.FC<NaturalStoneProps> = ({
  active,
  reducedMotion,
}) => {
  const [webglAvailable, setWebglAvailable] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [lowPower, setLowPower] = useState<boolean>(false);
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(false);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    setWebglAvailable(isWebGLSupported());
    const updateSizing = () => {
      const cores = navigator.hardwareConcurrency ?? 8;
      setLowPower(cores <= 4 || window.innerWidth < 768);
      setIsSmallScreen(window.innerWidth < 640);
    };
    updateSizing();
    window.addEventListener('resize', updateSizing, { passive: true });
    return () => window.removeEventListener('resize', updateSizing);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [reducedMotion]);

  const handleContextLost = useCallback(() => {
    setContextLost(true);
  }, []);

  const handleContextRestored = useCallback(() => {
    setContextLost(false);
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Soft misty glow beneath the stone */}
      <div
        className="absolute inset-x-6 bottom-2 h-24 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 60%, rgba(207, 235, 211, 0.14) 0%, rgba(20, 67, 42, 0.08) 55%, transparent 78%)',
        }}
        aria-hidden="true"
      />

      {webglAvailable ? (
        <WebGLErrorBoundary fallback={<StoneFallbackSvg />}>
          <Suspense fallback={<StoneFallbackSvg />}>
            {/* Keep Canvas mounted during contextLost so webglcontextrestored can fire */}
            <div
              className={`w-full h-full ${contextLost ? 'hidden' : 'block'}`}
            >
              <NaturalStoneScene
                active={active}
                reducedMotion={reducedMotion}
                lowPower={lowPower}
                isSmallScreen={isSmallScreen}
                pointerRef={pointerRef}
                onContextLost={handleContextLost}
                onContextRestored={handleContextRestored}
              />
            </div>
            {contextLost && <StoneFallbackSvg />}
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        <StoneFallbackSvg />
      )}
    </div>
  );
};
