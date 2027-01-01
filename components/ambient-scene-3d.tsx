"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import type { Group, Points as ThreePoints } from "three";
import { ErrorBoundary } from "./motion-boundary";

function AmbientRig() {
  const group = useRef<Group>(null);
  const dust = useRef<ThreePoints>(null);
  const scrollRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRef.current = window.scrollY / max;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const positions = useMemo(() => {
    const count = 240;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 18 - 9;
      arr[i * 3 + 1] = ((Math.sin(i * 78.233) * 43758.5453) % 1) * 14 - 7;
      arr[i * 3 + 2] = ((Math.sin(i * 39.425) * 43758.5453) % 1) * 10 - 6;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const s = scrollRef.current;
    const px = state.pointer.x;
    const py = state.pointer.y;
    if (group.current) {
      const targetRotY = t * 0.05 + s * Math.PI * 1.1 + px * 0.22;
      const targetRotX = Math.sin(t * 0.18) * 0.1 + s * 0.55 - py * 0.18;
      group.current.rotation.y += (targetRotY - group.current.rotation.y) * 0.06;
      group.current.rotation.x += (targetRotX - group.current.rotation.x) * 0.06;
      const pulse = 1 + Math.sin(t * 0.45) * 0.025 + Math.sin(s * Math.PI) * 0.08;
      group.current.scale.setScalar(pulse);
    }
    if (dust.current) {
      dust.current.rotation.y -= delta * 0.018;
      dust.current.position.y = Math.sin(t * 0.2) * 0.25 + s * 1.6;
      dust.current.position.x = px * 0.35;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 4]} intensity={1.35} color="#ffe3a8" />
      <group ref={group} position={[0, 0, -4]}>
        <mesh rotation={[0.45, 0.2, 0]}>
          <torusGeometry args={[4.4, 0.022, 16, 160]} />
          <meshStandardMaterial color="#d8b46a" metalness={0.88} roughness={0.18} transparent opacity={0.62} />
        </mesh>
        <mesh rotation={[-0.6, 0.8, 0.3]}>
          <torusGeometry args={[5.6, 0.016, 16, 160]} />
          <meshStandardMaterial color="#254b94" metalness={0.8} roughness={0.26} transparent opacity={0.5} />
        </mesh>
        <mesh rotation={[1.1, -0.4, 0.7]}>
          <torusGeometry args={[3.2, 0.01, 12, 128]} />
          <meshStandardMaterial color="#f2d68a" metalness={0.92} roughness={0.15} transparent opacity={0.42} />
        </mesh>
      </group>
      <Points ref={dust} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#e8c77a"
          size={0.045}
          sizeAttenuation
          depthWrite={false}
          opacity={0.45}
        />
      </Points>
    </>
  );
}

export function AmbientScene3D() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrow = window.matchMedia("(max-width: 768px)");
    const update = () => setEnabled(!reduced.matches && !narrow.matches);
    update();
    reduced.addEventListener("change", update);
    narrow.addEventListener("change", update);
    return () => {
      reduced.removeEventListener("change", update);
      narrow.removeEventListener("change", update);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="ambient-3d" aria-hidden="true">
      <ErrorBoundary fallback={null}>
        <Canvas
          dpr={[1, 1.25]}
          camera={{ position: [0, 0, 7], fov: 45 }}
          gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
        >
          <AmbientRig />
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}
