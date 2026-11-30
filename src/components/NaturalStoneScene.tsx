import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { STONE_CONFIG } from '../config/media';

interface NaturalStoneSceneProps {
  active: boolean;
  reducedMotion: boolean;
  lowPower: boolean;
  isSmallScreen: boolean;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  onContextLost: () => void;
  onContextRestored: () => void;
}

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function noise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const c000 = hash3(ix, iy, iz);
  const c100 = hash3(ix + 1, iy, iz);
  const c010 = hash3(ix, iy + 1, iz);
  const c110 = hash3(ix + 1, iy + 1, iz);
  const c001 = hash3(ix, iy, iz + 1);
  const c101 = hash3(ix + 1, iy, iz + 1);
  const c011 = hash3(ix, iy + 1, iz + 1);
  const c111 = hash3(ix + 1, iy + 1, iz + 1);

  return lerp(
    lerp(lerp(c000, c100, ux), lerp(c010, c110, ux), uy),
    lerp(lerp(c001, c101, ux), lerp(c011, c111, ux), uy),
    uz
  );
}

function fbm3(x: number, y: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    value += amp * noise3(x * freq, y * freq, z * freq);
    freq *= 2.05;
    amp *= 0.5;
  }
  return value;
}

function buildBoulderGeometry(detail: number): THREE.BufferGeometry {
  const base = new THREE.IcosahedronGeometry(1, detail);
  base.deleteAttribute('normal');
  const geo = mergeVertices(base, 1e-4);
  base.dispose();
  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);
  const v = new THREE.Vector3();

  const warmStone = new THREE.Color('#a49d8a');
  const coolStone = new THREE.Color('#6f756a');
  const creviceDark = new THREE.Color('#41483f');
  const mossDeep = new THREE.Color('#4d7c27');
  const mossBright = new THREE.Color('#84b439');
  const mixed = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x;
    const ny = v.y;
    const nz = v.z;

    const macro = fbm3(nx * 1.45 + 3.1, ny * 1.35 + 1.7, nz * 1.45 + 5.2, 4);
    const ridged = 1 - Math.abs(fbm3(nx * 3.1 + 9.2, ny * 3.1, nz * 3.1, 3) * 2 - 1);
    const strata = Math.sin(ny * 7.5 + macro * 3.2) * 0.035;

    const radius = 0.88 + (macro - 0.5) * 0.42 + (ridged - 0.5) * 0.14 + strata;

    const sx = nx * radius * 1.56;
    let sy = ny * radius * 0.88;
    let sz = nz * radius * 1.18;

    if (sy > 0.36) {
      sy = 0.36 + (sy - 0.36) * 0.48;
    }
    if (sy < -0.45) {
      sy = -0.45 + (sy + 0.45) * 0.32;
    }

    if (nz > 0.25 && ny > -0.25 && ny < 0.38 && Math.abs(nx) < 0.65) {
      const hollow = (1 - Math.abs(nx) / 0.65) * 0.18;
      sz -= hollow * (nz - 0.25);
    }

    pos.setXYZ(i, sx, sy, sz);

    const earthMix = fbm3(sx * 1.9 + 2.0, sy * 1.9, sz * 1.9, 3);
    mixed.copy(coolStone).lerp(warmStone, THREE.MathUtils.clamp(earthMix * 1.25, 0, 1));

    const crackMask = THREE.MathUtils.smoothstep(ridged, 0.72, 0.94);
    mixed.lerp(creviceDark, crackMask * 0.48);

    const mossNoise = fbm3(sx * 3.4 + 11.4, sy * 2.5 + 4.1, sz * 3.4 + 8.7, 3);
    const topWeight = THREE.MathUtils.smoothstep(ny + (mossNoise - 0.5) * 0.55, 0.12, 0.52);
    const mossTone = mossDeep.clone().lerp(mossBright, THREE.MathUtils.clamp(mossNoise * 1.3, 0, 1));
    mixed.lerp(mossTone, topWeight * 0.92);

    colors[i * 3] = mixed.r;
    colors[i * 3 + 1] = mixed.g;
    colors[i * 3 + 2] = mixed.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildPBRDetailTextures(size: number): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  shadowMap: THREE.CanvasTexture;
} {
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (bCtx && rCtx) {
    const bImg = bCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const u = (x / size) * 8;
        const v = (y / size) * 8;
        const grain = fbm3(u * 2.4, v * 2.4, 1.3, 3);
        const pit = hash3(x * 0.7, y * 0.7, 4.2);
        const h = Math.floor(THREE.MathUtils.clamp((grain * 0.78 + pit * 0.22) * 255, 0, 255));
        const r = Math.floor(THREE.MathUtils.clamp((0.72 + grain * 0.25) * 255, 140, 255));
        const idx = (y * size + x) * 4;
        bImg.data[idx] = h;
        bImg.data[idx + 1] = h;
        bImg.data[idx + 2] = h;
        bImg.data[idx + 3] = 255;

        rImg.data[idx] = r;
        rImg.data[idx + 1] = r;
        rImg.data[idx + 2] = r;
        rImg.data[idx + 3] = 255;
      }
    }
    bCtx.putImageData(bImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(128, 128, 18, 128, 128, 122);
    grad.addColorStop(0, 'rgba(3, 10, 6, 0.72)');
    grad.addColorStop(0.55, 'rgba(3, 10, 6, 0.34)');
    grad.addColorStop(1, 'rgba(3, 10, 6, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 256, 256);
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);

  const shadowMap = new THREE.CanvasTexture(shadowCanvas);
  shadowMap.colorSpace = THREE.SRGBColorSpace;

  return { bumpMap, roughnessMap, shadowMap };
}

/**
 * Ensures R3F invalidates & redraws immediately whenever active switches from false -> true,
 * and listens for WebGL context loss/restoration on the underlying canvas.
 */
const LoopAndContextController: React.FC<{
  active: boolean;
  onContextLost: () => void;
  onContextRestored: () => void;
}> = ({ active, onContextLost, onContextRestored }) => {
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    if (active) {
      invalidate();
    }
  }, [active, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      onContextLost();
    };
    const handleRestored = () => {
      onContextRestored();
      invalidate();
    };

    canvas.addEventListener('webglcontextlost', handleLost);
    canvas.addEventListener('webglcontextrestored', handleRestored);
    return () => {
      canvas.removeEventListener('webglcontextlost', handleLost);
      canvas.removeEventListener('webglcontextrestored', handleRestored);
    };
  }, [gl, invalidate, onContextLost, onContextRestored]);

  return null;
};

interface FernClusterProps {
  position: [number, number, number];
  rotationY: number;
  scale?: number;
}

const FernCluster: React.FC<FernClusterProps> = ({
  position,
  rotationY,
  scale = 1,
}) => {
  const fronds = useMemo(
    () => [
      { ry: -0.6, rz: 0.58, len: 0.65, color: '#3b6c26' },
      { ry: -0.15, rz: 0.44, len: 0.74, color: '#4f8a3d' },
      { ry: 0.35, rz: 0.52, len: 0.68, color: '#356122' },
      { ry: 0.85, rz: 0.64, len: 0.58, color: '#5d953e' },
      { ry: -1.05, rz: 0.7, len: 0.52, color: '#2f571e' },
    ],
    []
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {fronds.map((frond, idx) => (
        <group key={idx} rotation={[0, frond.ry, frond.rz]}>
          <mesh position={[0, frond.len * 0.45, 0]}>
            <cylinderGeometry args={[0.008, 0.015, frond.len, 5]} />
            <meshStandardMaterial color="#3c6725" roughness={0.85} />
          </mesh>
          {[0.18, 0.3, 0.42, 0.54, 0.66, 0.78].map((t, lIdx) => {
            const width = (1 - t * 0.72) * 0.24;
            return (
              <group key={lIdx} position={[0, frond.len * t, 0]}>
                <mesh
                  position={[width * 0.5, 0, 0]}
                  rotation={[0.25, 0, -0.35]}
                  scale={[width, 0.018, 0.045]}
                >
                  <sphereGeometry args={[1, 6, 4]} />
                  <meshStandardMaterial color={frond.color} roughness={0.8} />
                </mesh>
                <mesh
                  position={[-width * 0.5, 0, 0]}
                  rotation={[-0.25, 0, 0.35]}
                  scale={[width, 0.018, 0.045]}
                >
                  <sphereGeometry args={[1, 6, 4]} />
                  <meshStandardMaterial color={frond.color} roughness={0.8} />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}
    </group>
  );
};

const StoneRig: React.FC<{
  reducedMotion: boolean;
  lowPower: boolean;
  isSmallScreen: boolean;
  pointerRef: React.RefObject<{ x: number; y: number }>;
}> = ({ reducedMotion, lowPower, isSmallScreen, pointerRef }) => {
  const rigRef = useRef<THREE.Group | null>(null);
  const boulderRef = useRef<THREE.Mesh | null>(null);
  const shadowRef = useRef<THREE.Mesh | null>(null);
  const shadowMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const boulderGeo = useMemo(
    () => buildBoulderGeometry(lowPower ? 4 : 5),
    [lowPower]
  );
  const pebbleGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);

  const textures = useMemo(
    () => buildPBRDetailTextures(lowPower ? 256 : 512),
    [lowPower]
  );

  useEffect(() => {
    return () => {
      boulderGeo.dispose();
      pebbleGeo.dispose();
      textures.bumpMap.dispose();
      textures.roughnessMap.dispose();
      textures.shadowMap.dispose();
    };
  }, [boulderGeo, pebbleGeo, textures]);

  const pebbles = useMemo(
    () => [
      { pos: [-1.36, -0.52, 0.62] as [number, number, number], scale: [0.15, 0.095, 0.13] as [number, number, number], rot: [0.1, 0.4, 0.2] as [number, number, number], color: '#8f9387' },
      { pos: [-0.62, -0.56, 1.18] as [number, number, number], scale: [0.09, 0.075, 0.085] as [number, number, number], rot: [0.2, 0.8, 0] as [number, number, number], color: '#798174' },
      { pos: [0.58, -0.55, 1.15] as [number, number, number], scale: [0.13, 0.085, 0.11] as [number, number, number], rot: [0, 0.5, -0.1] as [number, number, number], color: '#9ca094' },
      { pos: [1.05, -0.57, 1.05] as [number, number, number], scale: [0.075, 0.055, 0.07] as [number, number, number], rot: [0.1, 1.1, 0.1] as [number, number, number], color: '#a5a496' },
      { pos: [1.34, -0.5, 0.56] as [number, number, number], scale: [0.18, 0.11, 0.15] as [number, number, number], rot: [0.05, -0.4, 0.15] as [number, number, number], color: '#a7a79b' },
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const rig = rigRef.current;
    const boulder = boulderRef.current;
    const shadow = shadowRef.current;
    const shadowMat = shadowMatRef.current;
    if (!rig || !boulder) return;

    if (reducedMotion) {
      boulder.rotation.y = 0.25;
      rig.position.y = 0;
      return;
    }

    boulder.rotation.y += dt * STONE_CONFIG.rotationSpeed;

    // Gentle floating of ~6px over a 6s cycle, with shadow responding
    const floatOffset =
      Math.sin(state.clock.elapsedTime * ((Math.PI * 2) / 6)) *
      STONE_CONFIG.floatAmplitude;
    rig.position.y = floatOffset;

    const targetRotX = pointerRef.current.y * 0.07;
    const targetRotZ = -pointerRef.current.x * 0.05;
    rig.rotation.x += (targetRotX - rig.rotation.x) * Math.min(1, dt * 4);
    rig.rotation.z += (targetRotZ - rig.rotation.z) * Math.min(1, dt * 4);

    if (shadow && shadowMat) {
      const normalizedHeight =
        (floatOffset + STONE_CONFIG.floatAmplitude) /
        (STONE_CONFIG.floatAmplitude * 2);
      const s = 1 - normalizedHeight * 0.07;
      shadow.scale.set(3.85 * s, 2.35 * s, 1);
      shadowMat.opacity = 0.84 - normalizedHeight * 0.16;
    }
  });

  const rigScale = isSmallScreen ? 0.68 : lowPower ? 0.8 : 0.92;
  const fernScale = isSmallScreen ? 0.78 : 0.94;

  return (
    <group position={[0, -0.04, 0]} scale={rigScale}>
      {/* Floating stone body only */}
      <group ref={rigRef}>
        <mesh ref={boulderRef} geometry={boulderGeo} castShadow receiveShadow>
          <meshStandardMaterial
            vertexColors
            roughness={0.94}
            metalness={0.03}
            bumpMap={textures.bumpMap}
            bumpScale={0.085}
            roughnessMap={textures.roughnessMap}
          />
        </mesh>
      </group>

      {/* Plants and pebbles rooted at the ground (do NOT float with the stone) */}
      <FernCluster
        position={[-1.48, -0.58, 0.36]}
        rotationY={0.45}
        scale={fernScale}
      />
      <FernCluster
        position={[1.46, -0.58, 0.4]}
        rotationY={-0.6}
        scale={fernScale}
      />
      <FernCluster
        position={[-0.78, -0.62, 1.02]}
        rotationY={0.22}
        scale={fernScale * 0.48}
      />
      <FernCluster
        position={[0.76, -0.62, 1.04]}
        rotationY={-0.32}
        scale={fernScale * 0.45}
      />

      {pebbles.map((p, idx) => (
        <mesh
          key={idx}
          geometry={pebbleGeo}
          position={p.pos}
          scale={p.scale}
          rotation={p.rot}
        >
          <meshStandardMaterial
            color={p.color}
            roughness={0.84}
            metalness={0.05}
          />
        </mesh>
      ))}

      <mesh
        ref={shadowRef}
        position={[0, -0.66, 0.05]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[3.85, 2.35, 1]}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          ref={shadowMatRef}
          map={textures.shadowMap}
          transparent
          depthWrite={false}
          opacity={0.78}
        />
      </mesh>
    </group>
  );
};

export const NaturalStoneScene: React.FC<NaturalStoneSceneProps> = ({
  active,
  reducedMotion,
  lowPower,
  isSmallScreen,
  pointerRef,
  onContextLost,
  onContextRestored,
}) => {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0.34, 5.1], fov: 40 }}
      gl={{
        alpha: true,
        antialias: !lowPower,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      }}
      style={{ background: 'transparent' }}
    >
      <LoopAndContextController
        active={active}
        onContextLost={onContextLost}
        onContextRestored={onContextRestored}
      />

      <directionalLight
        position={[-4.8, 5.6, 3.8]}
        intensity={2.25}
        color="#ffe6b3"
      />
      <directionalLight
        position={[4.2, 1.2, 2.6]}
        intensity={0.85}
        color="#8cd39b"
      />
      <directionalLight
        position={[0.6, 3.4, -4.5]}
        intensity={0.75}
        color="#cfebd3"
      />
      <ambientLight intensity={0.48} color="#285239" />
      {/* Subtle green ground bounce light */}
      <hemisphereLight args={['#cfebd3', '#1b4d2b', 0.38]} />

      <StoneRig
        reducedMotion={reducedMotion}
        lowPower={lowPower}
        isSmallScreen={isSmallScreen}
        pointerRef={pointerRef}
      />
    </Canvas>
  );
};

export default NaturalStoneScene;
