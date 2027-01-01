"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { MathUtils, ShaderMaterial, Vector3, type PointLight } from "three";
import { ErrorBoundary } from "../motion-boundary";
import { DevSatyaEmblem3D } from "./emblem-3d";
import { stageStore } from "./stage-store";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uWarmMix;
  uniform float uGlowShift;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;
    float p1 = sin(uv.x * 3.8 + uTime * 0.22) * 0.5 + 0.5;
    float p2 = cos(uv.y * 3.2 - uTime * 0.16) * 0.5 + 0.5;
    vec2 center = vec2(mix(0.72, 0.28, uGlowShift) + sin(uTime * 0.14) * 0.04, 0.48);
    float glow = smoothstep(0.95, 0.1, distance(uv, center));

    vec3 midnight = vec3(0.02, 0.043, 0.125);   // #050B20
    vec3 royal = vec3(0.255, 0.412, 0.882);     // #4169E1
    vec3 neon = vec3(0.0, 0.749, 1.0);          // #00BFFF
    vec3 goldBrown = vec3(0.6, 0.396, 0.082);   // #996515

    vec3 hero = mix(midnight, royal * 0.28, glow * 0.72 + p1 * 0.12);
    hero += neon * pow(glow * p2, 3.2) * 0.14;
    hero += goldBrown * smoothstep(0.85, 0.15, distance(uv, vec2(0.64, 0.62))) * 0.12;

    vec3 warm = mix(midnight, goldBrown * 0.26, glow * 0.62 + p2 * 0.12);
    warm += royal * pow(p1, 2.8) * 0.12;

    vec3 col = mix(hero, warm, uWarmMix);
    gl_FragColor = vec4(col, 1.0);
  }
`;

function StageController({ route, compact }: { route: string; compact: boolean }) {
  const warmMix = useRef(0);
  const glowShift = useRef(0);
  const keyLightRef = useRef<PointLight>(null);
  const blueLightRef = useRef<PointLight>(null);
  const lookTarget = useMemo(() => new Vector3(0, 0, 0), []);

  const isWarm =
    route === "/about" || route === "/contact" || route === "/hire" || route === "/join";

  const shaderMat = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uWarmMix: { value: 0 },
          uGlowShift: { value: 0 },
        },
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => () => shaderMat.dispose(), [shaderMat]);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      stageStore.scroll = Math.max(0, Math.min(1, window.scrollY / max));
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      stageStore.pointerX = e.clientX / window.innerWidth - 0.5;
      stageStore.pointerY = e.clientY / window.innerHeight - 0.5;
    };
    const onTouch = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      stageStore.pointerX = touch.clientX / window.innerWidth - 0.5;
      stageStore.pointerY = touch.clientY / window.innerHeight - 0.5;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
    };
  }, [route]);

  useFrame(({ camera, clock }, delta) => {
    const dt = Math.min(0.05, delta);
    const s = stageStore.scroll;

    const targetWarm = isWarm ? 0.65 : route === "/" ? Math.sin(s * Math.PI) * 0.42 : 0.15;
    const targetGlow = route === "/" ? Math.sin(s * Math.PI * 2) * 0.5 + 0.5 : isWarm ? 0.25 : 0.5;

    warmMix.current = MathUtils.damp(warmMix.current, targetWarm, 2.4, dt);
    glowShift.current = MathUtils.damp(glowShift.current, targetGlow, 2.2, dt);

    shaderMat.uniforms.uTime.value = clock.elapsedTime;
    shaderMat.uniforms.uWarmMix.value = warmMix.current;
    shaderMat.uniforms.uGlowShift.value = glowShift.current;

    const px = compact ? 0 : stageStore.pointerX * 0.35;
    const py = compact ? 0 : stageStore.pointerY * 0.2;

    camera.position.x = MathUtils.damp(camera.position.x, px * 0.9, 3.2, dt);
    camera.position.y = MathUtils.damp(camera.position.y, 0.15 - py * 0.6, 3.2, dt);
    camera.position.z = MathUtils.damp(camera.position.z, 7.2 + s * 0.45, 3.2, dt);
    lookTarget.set(0, 0, 0);
    camera.lookAt(lookTarget);

    // Subtle pointer-responsive lighting sweep across metallic ribbon surfaces
    if (keyLightRef.current) {
      keyLightRef.current.position.x = MathUtils.damp(keyLightRef.current.position.x, 3.2 + px * 5.0, 3.4, dt);
      keyLightRef.current.position.y = MathUtils.damp(keyLightRef.current.position.y, 2.5 - py * 3.5, 3.4, dt);
    }
    if (blueLightRef.current) {
      blueLightRef.current.position.x = MathUtils.damp(blueLightRef.current.position.x, -1.5 - px * 4.0, 3.4, dt);
    }
  });

  return (
    <>
      <color attach="background" args={["#050B20"]} />

      <mesh position={[0, 0, -10]} scale={[38, 22, 1]} material={shaderMat}>
        <planeGeometry args={[1, 1]} />
      </mesh>

      <ambientLight intensity={0.42} color="#dce8ff" />
      <directionalLight position={[5, 6, 7]} intensity={2.2} color="#FFF8E7" />
      <directionalLight position={[-6, 2, 4]} intensity={1.35} color="#00BFFF" />
      <directionalLight position={[2, -5, 5]} intensity={1.1} color="#D4AF37" />
      <pointLight ref={keyLightRef} position={[3.2, 2.5, 3.5]} intensity={24} distance={14} color="#E8C98A" />
      <pointLight ref={blueLightRef} position={[-1.5, -1.0, 2.5]} intensity={16} distance={12} color="#4169E1" />

      <Environment resolution={compact ? 64 : 128} frames={1}>
        <Lightformer form="rect" intensity={3.4} color="#FFF8E7" position={[3, 4, 6]} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={2.6} color="#00BFFF" position={[-6, 2, 0]} scale={[4, 8, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#E8C98A" position={[6, 0, 2]} scale={[5, 6, 1]} />
        <Lightformer form="ring" intensity={2.0} color="#4169E1" position={[0, 6, -4]} scale={[10, 10, 1]} />
      </Environment>

      <DevSatyaEmblem3D route={route} />
    </>
  );
}

export function PersistentStage() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [compact, setCompact] = useState(false);
  const [reduced, setReduced] = useState(false);

  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    setMounted(true);
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqNarrow = window.matchMedia("(max-width: 768px)");
    const update = () => {
      setReduced(mqReduced.matches);
      setCompact(mqNarrow.matches || (navigator.hardwareConcurrency || 8) <= 4);
    };
    update();
    mqReduced.addEventListener("change", update);
    mqNarrow.addEventListener("change", update);
    return () => {
      mqReduced.removeEventListener("change", update);
      mqNarrow.removeEventListener("change", update);
    };
  }, []);

  if (isAdmin) return null;

  return (
    <div className="persistent-stage" aria-hidden="true">
      {mounted && !reduced && (
        <ErrorBoundary fallback={null}>
          <Canvas
            dpr={compact ? 1 : [1, 1.75]}
            camera={{ position: [0, 0.15, 7.2], fov: compact ? 48 : 38, near: 0.1, far: 45 }}
            gl={{
              antialias: true,
              alpha: false,
              powerPreference: compact ? "low-power" : "high-performance",
            }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
              });
            }}
          >
            <Suspense fallback={null}>
              <StageController route={pathname} compact={compact} />
            </Suspense>
          </Canvas>
        </ErrorBoundary>
      )}
    </div>
  );
}
