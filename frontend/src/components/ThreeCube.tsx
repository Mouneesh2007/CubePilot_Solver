import React, { Component, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { CubeColor, CubeState, FaceName, SolverFaceLetter } from '../types/cube';
import { CUBE_COLOR_META } from '../utils/colorUtils';
import { ActiveAnimation } from '../hooks/useSolver';

interface ThreeCubeProps {
  cubeState: CubeState;
  activeAnimation?: ActiveAnimation | null;
  onAnimationComplete?: () => void;
  playbackSpeed?: number;
  highlightFace?: FaceName | null;
  autoRotate?: boolean;
  heightClass?: string;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#FAF8F2] p-6 text-center">
          <p className="text-sm font-semibold text-[#111111]">
            3D WebGL Renderer Unavailable
          </p>
          <p className="mt-1 text-xs text-neutral-600">
            Your browser or graphics context could not initialize WebGL. Use the 2D net
            preview and step cards to continue solving.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function getStickerHex(color: CubeColor | '' | undefined): string {
  if (!color || !CUBE_COLOR_META[color]) return '#2B2B2B';
  return CUBE_COLOR_META[color].hex;
}

interface CubeletProps {
  x: number;
  y: number;
  z: number;
  cubeState: CubeState;
  highlightFace?: FaceName | null;
}

const SPACING = 1.03;
const STICKER_SIZE = 0.82;
const STICKER_OFFSET = 0.502;

const Cubelet: React.FC<CubeletProps> = ({
  x,
  y,
  z,
  cubeState,
  highlightFace,
}) => {
  const stickers = useMemo(() => {
    const items: Array<{
      key: string;
      face: FaceName;
      pos: [number, number, number];
      rot: [number, number, number];
      color: string;
    }> = [];

    if (x === 1) {
      const idx = (1 - y) * 3 + (1 - z);
      items.push({
        key: 'right',
        face: 'right',
        pos: [STICKER_OFFSET, 0, 0],
        rot: [0, Math.PI / 2, 0],
        color: getStickerHex(cubeState.right[idx]),
      });
    }
    if (x === -1) {
      const idx = (1 - y) * 3 + (z + 1);
      items.push({
        key: 'left',
        face: 'left',
        pos: [-STICKER_OFFSET, 0, 0],
        rot: [0, -Math.PI / 2, 0],
        color: getStickerHex(cubeState.left[idx]),
      });
    }
    if (y === 1) {
      const idx = (z + 1) * 3 + (x + 1);
      items.push({
        key: 'up',
        face: 'up',
        pos: [0, STICKER_OFFSET, 0],
        rot: [-Math.PI / 2, 0, 0],
        color: getStickerHex(cubeState.up[idx]),
      });
    }
    if (y === -1) {
      const idx = (1 - z) * 3 + (x + 1);
      items.push({
        key: 'down',
        face: 'down',
        pos: [0, -STICKER_OFFSET, 0],
        rot: [Math.PI / 2, 0, 0],
        color: getStickerHex(cubeState.down[idx]),
      });
    }
    if (z === 1) {
      const idx = (1 - y) * 3 + (x + 1);
      items.push({
        key: 'front',
        face: 'front',
        pos: [0, 0, STICKER_OFFSET],
        rot: [0, 0, 0],
        color: getStickerHex(cubeState.front[idx]),
      });
    }
    if (z === -1) {
      const idx = (1 - y) * 3 + (1 - x);
      items.push({
        key: 'back',
        face: 'back',
        pos: [0, 0, -STICKER_OFFSET],
        rot: [0, Math.PI, 0],
        color: getStickerHex(cubeState.back[idx]),
      });
    }

    return items;
  }, [x, y, z, cubeState]);

  return (
    <group position={[x * SPACING, y * SPACING, z * SPACING]}>
      {/* Jet-black cubelet core contrasts cleanly against white/gold studio */}
      <RoundedBox args={[0.98, 0.98, 0.98]} radius={0.08} smoothness={3}>
        <meshStandardMaterial color="#111111" roughness={0.38} metalness={0.25} />
      </RoundedBox>
      {stickers.map((s) => {
        const isHighlighted = highlightFace === s.face;
        return (
          <mesh key={s.key} position={s.pos} rotation={s.rot}>
            <planeGeometry args={[STICKER_SIZE, STICKER_SIZE]} />
            <meshStandardMaterial
              color={s.color}
              roughness={0.28}
              metalness={0.06}
              emissive={isHighlighted ? '#D4AF37' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.22 : 0}
            />
          </mesh>
        );
      })}
    </group>
  );
};

interface RotationConfig {
  axis: 'x' | 'y' | 'z';
  layerCoord: 1 | -1;
  targetAngle: number;
  face: FaceName;
}

function parseAnimationConfig(anim: ActiveAnimation): RotationConfig {
  const letter = anim.notation[0] as SolverFaceLetter;
  const mod = anim.notation.slice(1);

  let axis: 'x' | 'y' | 'z' = 'y';
  let layerCoord: 1 | -1 = 1;
  let baseAngle = -Math.PI / 2;
  let face: FaceName = 'up';

  switch (letter) {
    case 'R':
      axis = 'x';
      layerCoord = 1;
      baseAngle = -Math.PI / 2;
      face = 'right';
      break;
    case 'L':
      axis = 'x';
      layerCoord = -1;
      baseAngle = Math.PI / 2;
      face = 'left';
      break;
    case 'U':
      axis = 'y';
      layerCoord = 1;
      baseAngle = -Math.PI / 2;
      face = 'up';
      break;
    case 'D':
      axis = 'y';
      layerCoord = -1;
      baseAngle = Math.PI / 2;
      face = 'down';
      break;
    case 'F':
      axis = 'z';
      layerCoord = 1;
      baseAngle = -Math.PI / 2;
      face = 'front';
      break;
    case 'B':
      axis = 'z';
      layerCoord = -1;
      baseAngle = Math.PI / 2;
      face = 'back';
      break;
  }

  let angle = baseAngle;
  if (mod === "'") angle = -baseAngle;
  else if (mod === '2') angle = baseAngle * 2;

  if (anim.reverse) angle = -angle;

  return { axis, layerCoord, targetAngle: angle, face };
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const CubeScene: React.FC<ThreeCubeProps> = ({
  cubeState,
  activeAnimation,
  onAnimationComplete,
  playbackSpeed = 1,
  highlightFace,
  autoRotate = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const layerRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);
  const completedIdRef = useRef<number | null>(null);

  const animConfig = useMemo(
    () => (activeAnimation ? parseAnimationConfig(activeAnimation) : null),
    [activeAnimation]
  );

  useEffect(() => {
    progressRef.current = 0;
    if (layerRef.current) {
      layerRef.current.rotation.set(0, 0, 0);
    }
  }, [activeAnimation?.id]);

  const coords = useMemo(() => {
    const list: Array<{ x: number; y: number; z: number; key: string }> = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          list.push({ x, y, z, key: `${x}_${y}_${z}` });
        }
      }
    }
    return list;
  }, []);

  useFrame((_state, delta) => {
    if (autoRotate && rootRef.current && !activeAnimation) {
      rootRef.current.rotation.y += delta * 0.42;
      rootRef.current.rotation.x = Math.sin(_state.clock.elapsedTime * 0.5) * 0.14 + 0.35;
    }

    if (activeAnimation && animConfig && layerRef.current) {
      if (completedIdRef.current === activeAnimation.id) return;

      const durationSec = Math.max(0.18, 0.55 / playbackSpeed);
      progressRef.current = Math.min(1, progressRef.current + delta / durationSec);
      const eased = easeInOutCubic(progressRef.current);
      const currentAngle = animConfig.targetAngle * eased;

      layerRef.current.rotation.set(
        animConfig.axis === 'x' ? currentAngle : 0,
        animConfig.axis === 'y' ? currentAngle : 0,
        animConfig.axis === 'z' ? currentAngle : 0
      );

      if (progressRef.current >= 1) {
        completedIdRef.current = activeAnimation.id;
        layerRef.current.rotation.set(0, 0, 0);
        onAnimationComplete?.();
      }
    }
  });

  const activeHighlight = animConfig?.face || highlightFace || null;

  const { staticCubelets, rotatingCubelets } = useMemo(() => {
    if (!animConfig) {
      return { staticCubelets: coords, rotatingCubelets: [] as typeof coords };
    }
    const stat: typeof coords = [];
    const rot: typeof coords = [];
    for (const c of coords) {
      const coordVal = c[animConfig.axis];
      if (coordVal === animConfig.layerCoord) rot.push(c);
      else stat.push(c);
    }
    return { staticCubelets: stat, rotatingCubelets: rot };
  }, [coords, animConfig]);

  return (
    <group ref={rootRef} rotation={autoRotate ? [0.35, -0.5, 0] : [0.38, -0.58, 0]}>
      {staticCubelets.map((c) => (
        <Cubelet
          key={c.key}
          x={c.x}
          y={c.y}
          z={c.z}
          cubeState={cubeState}
          highlightFace={activeHighlight}
        />
      ))}
      <group ref={layerRef}>
        {rotatingCubelets.map((c) => (
          <Cubelet
            key={c.key}
            x={c.x}
            y={c.y}
            z={c.z}
            cubeState={cubeState}
            highlightFace={activeHighlight}
          />
        ))}
      </group>
    </group>
  );
};

export const ThreeCube: React.FC<ThreeCubeProps> = (props) => {
  const { heightClass = 'h-[340px] sm:h-[400px]' } = props;

  return (
    <CanvasErrorBoundary>
      <div
        className={`relative w-full ${heightClass} overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#FAF8F2] via-[#FFFFFF] to-[#F2ECE0]`}
      >
        <Canvas
          camera={{ position: [4.6, 3.6, 5.2], fov: 42 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={1.15} />
          <directionalLight position={[6, 8, 6]} intensity={1.1} />
          <directionalLight position={[-6, -5, -4]} intensity={0.45} color="#F3DC8B" />
          <pointLight position={[0, 4, 6]} intensity={0.55} color="#FFF8E1" />

          <CubeScene {...props} />

          <OrbitControls
            enablePan={false}
            enableZoom
            enableDamping
            dampingFactor={0.08}
            minDistance={4.2}
            maxDistance={9.5}
          />
        </Canvas>

        <div className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-[#D4AF37]/40 bg-[#111111]/85 px-3 py-1 text-[11px] font-medium text-[#F3DC8B] backdrop-blur-md">
          Drag to orbit · Scroll to zoom
        </div>
      </div>
    </CanvasErrorBoundary>
  );
};
