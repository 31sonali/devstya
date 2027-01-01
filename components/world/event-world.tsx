"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PointMaterial, Points, useTexture } from "@react-three/drei";
import {
  CatmullRomCurve3,
  DoubleSide,
  ExtrudeGeometry,
  MathUtils,
  Shape,
  Vector3,
  type Group,
} from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { ErrorBoundary } from "../motion-boundary";
import paths from "../monogram-paths.json";

export type WorldState = { progress: number; px: number; py: number };

const EXHIBITION_TEXTURES = [
  "/real-events/bride-feedback.jpg",
  "/real-events/kitchen-xpress.jpg",
  "/real-events/sukoon-vadodara.jpg",
  "/real-events/eva-mall-christmas-1.jpg",
  "/real-events/eva-mall-christmas-2.jpg",
];

function useMonogramGeometry() {
  const geometries = useMemo(() => {
    const markup =
      '<svg xmlns="http://www.w3.org/2000/svg"><path d="' +
      paths.navy +
      '"/><path d="' +
      paths.gold +
      '"/></svg>';
    return new SVGLoader().parse(markup).paths.map(
      (path) =>
        new ExtrudeGeometry(SVGLoader.createShapes(path), {
          depth: 16,
          bevelEnabled: true,
          bevelThickness: 2.1,
          bevelSize: 1.3,
          bevelSegments: 4,
          curveSegments: 28,
        }),
    );
  }, []);
  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries]);
  return geometries;
}

/* Scene 1: The Beginning — Ceremonial Entrance & High-Res Monogram */
function SceneBeginning() {
  const [navy, gold] = useMonogramGeometry();
  const arch = useMemo(() => {
    const s = new Shape();
    s.moveTo(3.6, 0);
    s.absarc(0, 0, 3.6, 0, Math.PI, false);
    s.lineTo(-3.2, 0);
    s.absarc(0, 0, 3.2, Math.PI, 0, true);
    s.lineTo(3.6, 0);
    return new ExtrudeGeometry(s, {
      depth: 0.45,
      bevelEnabled: true,
      bevelSize: 0.04,
      bevelThickness: 0.05,
      bevelSegments: 3,
      curveSegments: 40,
    });
  }, []);
  useEffect(() => () => arch.dispose(), [arch]);

  return (
    <group position={[0, 0, 0]}>
      {/* Ceremonial Archway */}
      <group position={[0, 1.3, -1.6]}>
        <mesh geometry={arch}>
          <meshStandardMaterial color="#0b1536" metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.24]}>
          <torusGeometry args={[3.22, 0.036, 12, 72, Math.PI]} />
          <meshStandardMaterial color="#00BFFF" metalness={0.9} roughness={0.18} emissive="#00BFFF" emissiveIntensity={0.48} />
        </mesh>
        <mesh position={[0, 0, 0.28]}>
          <torusGeometry args={[3.35, 0.02, 12, 72, Math.PI]} />
          <meshStandardMaterial color="#D4AF37" metalness={0.92} roughness={0.2} emissive="#996515" emissiveIntensity={0.35} />
        </mesh>
        {[-3.4, 3.4].map((x) => (
          <mesh key={x} position={[x, -1.9, 0.22]}>
            <boxGeometry args={[0.42, 3.8, 0.5]} />
            <meshStandardMaterial color="#0c183d" metalness={0.5} roughness={0.34} />
          </mesh>
        ))}
      </group>
      {/* Plinth */}
      <mesh position={[0, -2.4, -0.4]}>
        <cylinderGeometry args={[1.9, 2.05, 0.2, 64]} />
        <meshStandardMaterial color="#0d1b45" metalness={0.62} roughness={0.32} />
      </mesh>
      <mesh position={[0, -2.29, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.82, 0.022, 12, 72]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.92} roughness={0.2} emissive="#00BFFF" emissiveIntensity={0.2} />
      </mesh>
      {/* High-Res Extruded Monogram */}
      <group position={[0, 0.35, -0.4]} scale={[0.0108, -0.0108, 0.0108]}>
        <group position={[-paths.width * 0.5, -paths.height * 0.5, 0]}>
          <mesh geometry={navy}>
            <meshPhysicalMaterial color="#4169E1" metalness={0.6} roughness={0.16} clearcoat={0.95} clearcoatRoughness={0.1} envMapIntensity={2.8} />
          </mesh>
          <mesh geometry={gold} position={[0, 0, 1.8]}>
            <meshPhysicalMaterial color="#D4AF37" metalness={0.92} roughness={0.14} clearcoat={0.75} clearcoatRoughness={0.1} envMapIntensity={3.0} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* Scene 2: Indian Wedding Mandap */
function SceneWedding() {
  const pillars: [number, number][] = [
    [-2.4, -15.5],
    [2.4, -15.5],
    [-2.4, -20.5],
    [2.4, -20.5],
  ];
  return (
    <group position={[0, 0, 0]}>
      {/* Mandap Raised Platform */}
      <mesh position={[0, -2.25, -18]}>
        <boxGeometry args={[6.4, 0.5, 6.4]} />
        <meshStandardMaterial color="#6e1f26" roughness={0.62} metalness={0.15} />
      </mesh>
      <mesh position={[0, -1.98, -18]}>
        <boxGeometry args={[6.6, 0.08, 6.6]} />
        <meshStandardMaterial color="#d8b46a" metalness={0.88} roughness={0.24} />
      </mesh>
      {/* 4 Sculpted Pillars + Floral Torans */}
      {pillars.map(([x, z], i) => (
        <group key={i} position={[x, 0.2, z]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.26, 4.4, 24]} />
            <meshStandardMaterial color="#d8b46a" metalness={0.85} roughness={0.24} />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <torusGeometry args={[0.3, 0.09, 10, 24]} />
            <meshStandardMaterial color="#d98c4a" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.35, 0]}>
            <torusGeometry args={[0.3, 0.08, 10, 24]} />
            <meshStandardMaterial color="#f5e6cc" roughness={0.85} />
          </mesh>
        </group>
      ))}
      {/* Maroon Silk Dome Canopy */}
      <mesh position={[0, 2.75, -18]}>
        <cylinderGeometry args={[0.3, 3.8, 1.4, 8]} />
        <meshStandardMaterial color="#751d25" roughness={0.72} metalness={0.1} />
      </mesh>
      <mesh position={[0, 2.4, -18]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.4, 0.08, 12, 48]} />
        <meshStandardMaterial color="#e0be74" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Hanging Chandelier */}
      <group position={[0, 1.55, -18]}>
        <mesh>
          <octahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color="#fff3cf" emissive="#ffd98a" emissiveIntensity={1.6} roughness={0.15} />
        </mesh>
        <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.75, 0.025, 10, 32]} />
          <meshStandardMaterial color="#e0be74" metalness={0.9} roughness={0.2} emissive="#e0be74" emissiveIntensity={0.4} />
        </mesh>
      </group>
      {/* Warm Aisle Carpet & Lanterns */}
      <mesh position={[0, -2.47, -12.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 10]} />
        <meshStandardMaterial color="#6a1b22" roughness={0.9} />
      </mesh>
      {[-1.55, 1.55].map((x) =>
        [-10, -12, -14].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, -2.2, z]}>
            <cylinderGeometry args={[0.09, 0.12, 0.55, 12]} />
            <meshStandardMaterial color="#ffdca0" emissive="#f3b955" emissiveIntensity={1.2} roughness={0.2} />
          </mesh>
        )),
      )}
    </group>
  );
}

/* Scene 3: Signature Scroll-Driven Event Transformation */
function SceneTransformation({ stateRef }: { stateRef: RefObject<WorldState> }) {
  const stageRef = useRef<Group>(null);
  const rigRef = useRef<Group>(null);
  const tablesRef = useRef<Group>(null);
  const ledRef = useRef<Group>(null);

  useFrame(() => {
    const t = MathUtils.clamp((stateRef.current.progress - 0.26) / 0.2, 0, 1);
    const ease = MathUtils.smoothstep(t, 0, 1);
    if (stageRef.current) {
      stageRef.current.position.y = MathUtils.lerp(-3.6, -2.15, ease);
      stageRef.current.scale.setScalar(MathUtils.lerp(0.65, 1, ease));
    }
    if (rigRef.current) {
      rigRef.current.position.y = MathUtils.lerp(5.2, 2.2, ease);
    }
    if (ledRef.current) {
      ledRef.current.scale.set(1, Math.max(0.01, ease), 1);
    }
    if (tablesRef.current) {
      tablesRef.current.children.forEach((child, idx) => {
        const local = MathUtils.clamp((ease - idx * 0.08) / 0.55, 0, 1);
        child.scale.setScalar(Math.max(0.001, local));
      });
    }
  });

  const tableCoords: [number, number][] = [
    [-2.8, -32.5],
    [2.8, -32.5],
    [-2.8, -35.8],
    [2.8, -35.8],
  ];

  return (
    <group position={[0, 0, 0]}>
      {/* Venue Floor Grid Marker */}
      <mesh position={[0, -2.48, -36]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#18161a" roughness={0.55} metalness={0.3} />
      </mesh>
      {/* Rising Stage */}
      <group ref={stageRef} position={[0, -3.6, -39]}>
        <mesh>
          <boxGeometry args={[7.4, 0.7, 3.6]} />
          <meshStandardMaterial color="#211d1a" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[7.5, 0.05, 3.7]} />
          <meshStandardMaterial color="#d8b46a" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>
      {/* LED Backdrop */}
      <group ref={ledRef} position={[0, 0.1, -40.5]}>
        <mesh>
          <boxGeometry args={[6.2, 3.2, 0.18]} />
          <meshStandardMaterial color="#162138" emissive="#2a3f75" emissiveIntensity={0.65} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <boxGeometry args={[5.8, 2.8, 0.04]} />
          <meshStandardMaterial color="#f5e3ba" emissive="#d8b46a" emissiveIntensity={0.35} roughness={0.3} />
        </mesh>
      </group>
      {/* Descending Truss Lighting Rig */}
      <group ref={rigRef} position={[0, 5.2, -37.2]}>
        <mesh>
          <boxGeometry args={[8.2, 0.18, 0.18]} />
          <meshStandardMaterial color="#8d8b88" metalness={0.85} roughness={0.25} />
        </mesh>
        {[-3, -1, 1, 3].map((x) => (
          <mesh key={x} position={[x, -0.22, 0]}>
            <cylinderGeometry args={[0.14, 0.22, 0.32, 16]} />
            <meshStandardMaterial color="#fff1c4" emissive="#ffcf70" emissiveIntensity={1.5} />
          </mesh>
        ))}
      </group>
      {/* Banquet Tables Scaling In */}
      <group ref={tablesRef}>
        {tableCoords.map(([x, z], i) => (
          <group key={i} position={[x, -2.15, z]}>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.85, 0.85, 0.08, 24]} />
              <meshStandardMaterial color="#f5f0e6" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.5, 0.65, 0.7, 20]} />
              <meshStandardMaterial color="#751d25" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.55, 0]}>
              <sphereGeometry args={[0.2, 12, 12]} />
              <meshStandardMaterial color="#e6a95c" roughness={0.75} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* Scene 4 & 5: Virtual Exhibition Gallery with Real Event Photography */
function ExhibitionFrame({
  url,
  position,
  rotationY,
}: {
  url: string;
  position: [number, number, number];
  rotationY: number;
}) {
  const texture = useTexture(url);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[3.4, 2.3, 0.08]} />
        <meshStandardMaterial color="#d8b46a" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh>
        <planeGeometry args={[3.18, 2.08]} />
        <meshStandardMaterial map={texture} roughness={0.35} metalness={0.05} side={DoubleSide} />
      </mesh>
    </group>
  );
}

function SceneExhibition() {
  return (
    <group position={[0, 0, 0]}>
      <ExhibitionFrame url={EXHIBITION_TEXTURES[0]} position={[-3.2, 0.25, -52]} rotationY={0.42} />
      <ExhibitionFrame url={EXHIBITION_TEXTURES[1]} position={[3.2, 0.25, -55]} rotationY={-0.42} />
      <ExhibitionFrame url={EXHIBITION_TEXTURES[2]} position={[-3.2, 0.25, -58.5]} rotationY={0.4} />
      <ExhibitionFrame url={EXHIBITION_TEXTURES[3]} position={[3.2, 0.25, -61.5]} rotationY={-0.4} />
      <ExhibitionFrame url={EXHIBITION_TEXTURES[4]} position={[0, 0.35, -65]} rotationY={0} />
    </group>
  );
}

/* Scene 6: Process Monoliths */
function SceneProcess() {
  return (
    <group position={[0, 0, 0]}>
      {[0, 1, 2, 3, 4].map((i) => {
        const z = -74 - i * 3.4;
        const x = i % 2 === 0 ? -1.8 : 1.8;
        return (
          <group key={i} position={[x, -0.6, z]}>
            <mesh>
              <boxGeometry args={[1.1, 3.6, 0.28]} />
              <meshStandardMaterial color="#1a1a1f" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.16]}>
              <boxGeometry args={[0.96, 3.44, 0.03]} />
              <meshStandardMaterial color="#d8b46a" metalness={0.88} roughness={0.22} emissive="#b58d3e" emissiveIntensity={0.22} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* Scene 7: Grand Finale Night Pavilion */
function SceneFinale() {
  const ringRef = useRef<Group>(null);
  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.y += delta * 0.12;
  });
  return (
    <group position={[0, 0, -96]}>
      <mesh position={[0, -2.4, 0]}>
        <cylinderGeometry args={[5.5, 5.8, 0.2, 64]} />
        <meshStandardMaterial color="#1c1816" metalness={0.6} roughness={0.3} />
      </mesh>
      <group ref={ringRef} position={[0, 1.4, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.2, 0.055, 16, 96]} />
          <meshStandardMaterial color="#f0c96f" metalness={0.92} roughness={0.18} emissive="#f0c96f" emissiveIntensity={0.45} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(angle) * 4.2, 0, Math.sin(angle) * 4.2]}>
              <sphereGeometry args={[0.16, 12, 12]} />
              <meshStandardMaterial color="#fff3cf" emissive="#ffd072" emissiveIntensity={1.8} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/* Atmospheric Champagne Dust Particles */
function Atmosphere({ compact }: { compact: boolean }) {
  const positions = useMemo(() => {
    const count = compact ? 160 : 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (((Math.sin(i * 12.989) * 43758.545) % 1) * 2 - 1) * 9;
      arr[i * 3 + 1] = (((Math.sin(i * 78.233) * 43758.545) % 1) * 2 - 1) * 4.8 + 0.5;
      arr[i * 3 + 2] = -(((Math.sin(i * 39.425) * 43758.545) % 1 + 1) % 1) * 105 + 6;
    }
    return arr;
  }, [compact]);
  return (
    <Points positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial transparent color="#f0d394" size={0.055} sizeAttenuation depthWrite={false} opacity={0.52} />
    </Points>
  );
}

function WorldRig({ stateRef, onReady, compact }: { stateRef: RefObject<WorldState>; onReady: () => void; compact: boolean }) {
  const started = useRef(false);
  const lookVec = useMemo(() => new Vector3(), []);

  const cameraPath = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(0, 0.7, 8.8),     // Scene 1: Beginning
        new Vector3(0, 0.5, -5.5),    // Through arch
        new Vector3(0, 0.85, -11.5),  // Scene 2: Mandap approach
        new Vector3(0.4, 1.3, -24),   // Mandap exit
        new Vector3(-1.2, 2.2, -31),  // Scene 3: Venue transformation
        new Vector3(0.6, 1.2, -45),   // Scene 4: Services transition
        new Vector3(0, 0.7, -50),     // Scene 5: Exhibition start
        new Vector3(0, 0.7, -60),     // Exhibition mid
        new Vector3(0, 1.0, -70),     // Scene 6: Process monoliths
        new Vector3(0, 1.2, -84),     // Process end
        new Vector3(0, 2.2, -86.5),   // Scene 7: Grand Finale pullback
      ]),
    [],
  );

  const lookPath = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(0, 0.3, -0.8),
        new Vector3(0, 0.4, -14),
        new Vector3(0, 0.3, -18),
        new Vector3(0, 0.1, -34),
        new Vector3(0, -0.2, -39),
        new Vector3(0, 0.2, -54),
        new Vector3(0, 0.25, -56),
        new Vector3(0, 0.25, -65),
        new Vector3(0, -0.2, -79),
        new Vector3(0, 0.2, -92),
        new Vector3(0, 0.6, -96),
      ]),
    [],
  );

  useFrame(({ camera }, delta) => {
    const t = MathUtils.clamp(stateRef.current.progress, 0, 1);
    const desired = cameraPath.getPointAt(t);
    const look = lookPath.getPointAt(t);
    const px = compact ? 0 : stateRef.current.px * 0.45;
    const py = compact ? 0 : stateRef.current.py * 0.25;
    const k = Math.min(1, delta * 5.2);
    camera.position.x = MathUtils.lerp(camera.position.x, desired.x + px, k);
    camera.position.y = MathUtils.lerp(camera.position.y, desired.y - py, k);
    camera.position.z = MathUtils.lerp(camera.position.z, desired.z, k);
    lookVec.lerp(look, k);
    camera.lookAt(lookVec);

    if (!started.current) {
      started.current = true;
      onReady();
    }
  });

  return (
    <>
      <color attach="background" args={["#050B20"]} />
      <fog attach="fog" args={["#050B20", 14, 42]} />
      <ambientLight intensity={0.48} color="#dce8ff" />
      <directionalLight position={[4, 8, 6]} intensity={2.4} color="#E8C98A" />
      <directionalLight position={[-5, 4, -20]} intensity={2.0} color="#00BFFF" />
      <pointLight position={[0, 1.4, -18]} intensity={34} distance={16} color="#D4AF37" />
      <pointLight position={[0, 2.5, -39]} intensity={30} distance={18} color="#00BFFF" />
      <pointLight position={[0, 2.5, -96]} intensity={52} distance={26} color="#4169E1" />
      <Environment resolution={compact ? 64 : 128} frames={1}>
        <Lightformer form="rect" intensity={3.2} color="#FFF8E7" position={[0, 3, 6]} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={2.8} color="#00BFFF" position={[-5, 2, -4]} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={2.6} color="#D4AF37" position={[5, 2, 0]} scale={[3, 6, 1]} />
      </Environment>
      {/* Continuous reflective midnight blue floor */}
      <mesh position={[0, -2.5, -50]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 140]} />
        <meshStandardMaterial color="#060e29" metalness={0.65} roughness={0.32} />
      </mesh>
      <SceneBeginning />
      <SceneWedding />
      <SceneTransformation stateRef={stateRef} />
      <SceneExhibition />
      <SceneProcess />
      <SceneFinale />
      <Atmosphere compact={compact} />
    </>
  );
}

export default function EventWorldCanvas({
  stateRef,
  onReady,
  compact,
}: {
  stateRef: RefObject<WorldState>;
  onReady: () => void;
  compact: boolean;
}) {
  return (
    <ErrorBoundary fallback={null}>
      <Canvas
        dpr={compact ? 1 : [1, 1.75]}
        camera={{ position: [0, 0.7, 8.8], fov: compact ? 50 : 40, near: 0.1, far: 160 }}
        gl={{ antialias: !compact, alpha: false, powerPreference: compact ? "low-power" : "high-performance" }}
      >
        <WorldRig stateRef={stateRef} onReady={onReady} compact={compact} />
      </Canvas>
    </ErrorBoundary>
  );
}
