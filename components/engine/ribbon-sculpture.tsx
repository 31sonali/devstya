"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  MathUtils,
  Vector3,
  type Group,
} from "three";
import { stageStore } from "./stage-store";

/**
 * Generates a high-resolution, smoothly tapered architectural ribbon BufferGeometry
 * swept along a 3D CatmullRomCurve3 spline. Preserves the exact approved geometry,
 * bevel cross-section, and normals from the approved Dev Satya homepage hero.
 */
function createRibbonGeometry(
  curve: CatmullRomCurve3,
  width: number,
  thickness: number,
  lengthSegments = 160,
  twistTurns = 0.85,
  taperEnds = true,
) {
  const frames = curve.computeFrenetFrames(lengthSegments, false);
  const vertices: number[] = [];
  const indices: number[] = [];
  const uvs: number[] = [];

  const profile: [number, number][] = [
    [-0.5, -0.32],
    [-0.44, -0.5],
    [0.44, -0.5],
    [0.5, -0.32],
    [0.5, 0.32],
    [0.44, 0.5],
    [-0.44, 0.5],
    [-0.5, 0.32],
  ];
  const ringCount = profile.length;
  const p = new Vector3();
  const n = new Vector3();
  const b = new Vector3();
  const v = new Vector3();

  for (let i = 0; i <= lengthSegments; i++) {
    const t = i / lengthSegments;
    curve.getPointAt(t, p);

    const angle = t * Math.PI * 2 * twistTurns;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const endEnvelope = taperEnds
      ? Math.pow(Math.sin(t * Math.PI), 0.55) * 0.88 + 0.12
      : 1;
    const w = width * endEnvelope;
    const h = thickness * (endEnvelope * 0.65 + 0.35);

    n.copy(frames.normals[i]).multiplyScalar(cos).addScaledVector(frames.binormals[i], sin);
    b.copy(frames.normals[i]).multiplyScalar(-sin).addScaledVector(frames.binormals[i], cos);

    for (let j = 0; j < ringCount; j++) {
      const [px, py] = profile[j];
      v.copy(p).addScaledVector(n, px * w).addScaledVector(b, py * h);
      vertices.push(v.x, v.y, v.z);
      uvs.push(t, j / ringCount);
    }
  }

  for (let i = 0; i < lengthSegments; i++) {
    for (let j = 0; j < ringCount; j++) {
      const next = (j + 1) % ringCount;
      const a = i * ringCount + j;
      const c = (i + 1) * ringCount + j;
      const d = (i + 1) * ringCount + next;
      const e = i * ringCount + next;
      indices.push(a, c, e);
      indices.push(c, d, e);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

type RibbonSpec = {
  id: string;
  phase: number;
  radius: number;
  height: number;
  width: number;
  thickness: number;
  twist: number;
  turns: number;
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  emissive: string;
  emissiveIntensity: number;
  spreadDir: [number, number, number];
};

const RIBBON_SPECS: RibbonSpec[] = [
  {
    id: "royal-core-1",
    phase: 0,
    radius: 1.55,
    height: 4.1,
    width: 0.48,
    thickness: 0.085,
    twist: 0.9,
    turns: 0.72,
    color: "#355fe0",
    metalness: 0.78,
    roughness: 0.2,
    clearcoat: 0.9,
    emissive: "#00BFFF",
    emissiveIntensity: 0.09,
    spreadDir: [-1.45, 0.55, -0.7],
  },
  {
    id: "gold-weave-1",
    phase: (Math.PI * 2) / 6,
    radius: 1.48,
    height: 4.0,
    width: 0.42,
    thickness: 0.078,
    twist: -0.85,
    turns: 0.75,
    color: "#D4AF37",
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 0.75,
    emissive: "#996515",
    emissiveIntensity: 0.1,
    spreadDir: [1.35, 0.45, -0.4],
  },
  {
    id: "sapphire-deep",
    phase: ((Math.PI * 2) / 6) * 2,
    radius: 1.78,
    height: 3.7,
    width: 0.34,
    thickness: 0.065,
    twist: 1.05,
    turns: 0.68,
    color: "#1b3a8a",
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 0.85,
    emissive: "#0055FF",
    emissiveIntensity: 0.12,
    spreadDir: [-1.1, -0.5, 0.5],
  },
  {
    id: "golden-brown",
    phase: ((Math.PI * 2) / 6) * 3,
    radius: 1.42,
    height: 3.9,
    width: 0.4,
    thickness: 0.072,
    twist: 0.78,
    turns: 0.7,
    color: "#996515",
    metalness: 0.88,
    roughness: 0.22,
    clearcoat: 0.65,
    emissive: "#996515",
    emissiveIntensity: 0.08,
    spreadDir: [1.15, -0.45, 0.6],
  },
  {
    id: "champagne-crest",
    phase: ((Math.PI * 2) / 6) * 4,
    radius: 1.9,
    height: 3.55,
    width: 0.2,
    thickness: 0.042,
    twist: -1.1,
    turns: 0.82,
    color: "#E8C98A",
    metalness: 0.95,
    roughness: 0.14,
    clearcoat: 0.8,
    emissive: "#E8C98A",
    emissiveIntensity: 0.07,
    spreadDir: [0.35, 0.95, -0.6],
  },
  {
    id: "neon-filament",
    phase: ((Math.PI * 2) / 6) * 5,
    radius: 1.28,
    height: 4.2,
    width: 0.095,
    thickness: 0.032,
    twist: 1.2,
    turns: 0.92,
    color: "#4db8ff",
    metalness: 0.82,
    roughness: 0.15,
    clearcoat: 1.0,
    emissive: "#00BFFF",
    emissiveIntensity: 0.45,
    spreadDir: [-0.45, -0.85, 0.3],
  },
];

type Pose = {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
  spread: number;
};

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const e = MathUtils.smoothstep(t, 0, 1);
  return {
    x: MathUtils.lerp(a.x, b.x, e),
    y: MathUtils.lerp(a.y, b.y, e),
    z: MathUtils.lerp(a.z, b.z, e),
    rx: MathUtils.lerp(a.rx, b.rx, e),
    ry: MathUtils.lerp(a.ry, b.ry, e),
    rz: MathUtils.lerp(a.rz, b.rz, e),
    scale: MathUtils.lerp(a.scale, b.scale, e),
    spread: MathUtils.lerp(a.spread, b.spread, e),
  };
}

/**
 * Multi-phase choreographed sculpture driven by route + scroll + active service tab + process step.
 * Phase 1 (scroll 0.00) preserves the EXACT approved homepage hero silhouette and framing.
 */
function getTargetPose(route: string, scroll: number, isDesktop: boolean): Pose {
  if (!isDesktop) {
    // Clean mobile choreography: sits below headline/CTAs on hero, softly frames content while scrolling
    if (route === "/") {
      const mobileStops: Pose[] = [
        { x: 0, y: -1.85, z: -1.2, rx: 0.14, ry: -0.35, rz: -0.18, scale: 0.62, spread: 0 },
        { x: 0.85, y: 0.4, z: -3.2, rx: 0.3, ry: 0.6, rz: 0.25, scale: 0.72, spread: 0.75 },
        { x: -0.7, y: 0.2, z: -2.8, rx: 0.2, ry: -0.8 + stageStore.serviceIndex * 0.45, rz: -0.1, scale: 0.68, spread: 0.25 },
        { x: 0, y: -0.2, z: -3.4, rx: 0.5, ry: 1.1, rz: 0.3, scale: 0.82, spread: 0.9 },
        { x: 0, y: 0.3, z: -2.6, rx: 0.12, ry: 1.8 + stageStore.processStep * 0.38, rz: 0, scale: 0.66, spread: 0.12 },
        { x: 0, y: -0.4, z: -2.9, rx: 0.35, ry: 2.3, rz: -0.2, scale: 0.72, spread: 0.5 },
      ];
      const idx = Math.min(mobileStops.length - 2, Math.floor(scroll * (mobileStops.length - 1)));
      const local = scroll * (mobileStops.length - 1) - idx;
      return lerpPose(mobileStops[idx], mobileStops[idx + 1], local);
    }
    return { x: 0.9, y: -1.6, z: -2.8, rx: 0.22, ry: 0.9, rz: 0.15, scale: 0.52, spread: 0.45 };
  }

  // Dedicated desktop poses per route — never identical static copies
  if (route === "/about") {
    return {
      x: 2.95,
      y: 0.1 + scroll * 0.3,
      z: -1.1,
      rx: 0.48 + scroll * 0.25,
      ry: 0.75 + scroll * 0.9,
      rz: 0.52,
      scale: 0.9,
      spread: 0.35 + Math.sin(scroll * Math.PI) * 0.45,
    };
  }
  if (route === "/services") {
    const si = stageStore.serviceIndex;
    return {
      x: 2.85,
      y: -0.1 + (si % 2 === 0 ? 0.22 : -0.18),
      z: -0.8,
      rx: 0.16 + si * 0.14,
      ry: -0.3 + si * 0.62,
      rz: -0.25 + (si % 3) * 0.22,
      scale: 0.92,
      spread: si % 2 === 0 ? 0.14 : 0.42,
    };
  }
  if (route === "/gallery") {
    return {
      x: 0,
      y: 0.15,
      z: -2.2,
      rx: 0.36 + scroll * 0.3,
      ry: 0.45 + scroll * 1.4,
      rz: 0.18,
      scale: 1.08,
      spread: 1.35, // Wide open arcs framing the gallery photographs
    };
  }
  if (route === "/join") {
    return {
      x: 2.85,
      y: 0.15,
      z: -0.85,
      rx: -0.18,
      ry: 1.15 + scroll * 0.75,
      rz: 0.08,
      scale: 0.92,
      spread: 0.08, // Tight upward braid symbolizing human unity & teamwork
    };
  }
  if (route === "/contact" || route === "/hire") {
    return {
      x: 3.1,
      y: 0.05,
      z: -1.4,
      rx: 0.28,
      ry: 1.7 + scroll * 0.55,
      rz: -0.32,
      scale: 0.85,
      spread: 0.48,
    };
  }
  if (route === "/locations" || route === "/opportunities") {
    return {
      x: 2.65,
      y: 0.2,
      z: -1.5,
      rx: 0.65,
      ry: 0.55 + scroll * 0.8,
      rz: 0.45,
      scale: 0.94,
      spread: 0.68,
    };
  }

  // Homepage continuous 6-phase scroll narrative
  const si = stageStore.serviceIndex;
  const ps = stageStore.processStep;
  const homeStops: Pose[] = [
    // Phase 1 — Approved Signature Hero (EXACT original position & silhouette)
    { x: 2.35, y: 0.05, z: 0, rx: 0.14, ry: -0.35, rz: -0.18, scale: 1.0, spread: 0.0 },
    // Phase 2 — Who We Are: Ribbons glide & separate gracefully wide behind content
    { x: -2.4, y: 0.15, z: -1.1, rx: 0.32, ry: 0.72, rz: 0.34, scale: 0.96, spread: 0.72 },
    // Phase 3 — Interactive Services: Re-converge on right & morph with active tab
    { x: 2.65, y: 0.05, z: -0.9, rx: 0.12 + si * 0.14, ry: 1.2 + si * 0.55, rz: -0.22 + si * 0.08, scale: 0.94, spread: 0.18 + (si % 2) * 0.24 },
    // Phase 4 — Our Work: Wide sculptural frame around real event campaigns
    { x: 0, y: 0.15, z: -2.0, rx: 0.42, ry: 2.1, rz: 0.2, scale: 1.12, spread: 1.4 },
    // Phase 5 — Execution Process: Precision converging crest synced to active step
    { x: 2.55, y: 0.1, z: -0.7, rx: 0.18 + ps * 0.08, ry: 2.85 + ps * 0.45, rz: -0.08, scale: 0.88, spread: 0.06 },
    // Phase 6 — Grand Contact Finale: Elegant open embrace into the footer
    { x: 2.2, y: -0.1, z: -0.6, rx: 0.24, ry: 3.55, rz: -0.28, scale: 0.95, spread: 0.52 },
  ];

  const span = homeStops.length - 1;
  const clamped = MathUtils.clamp(scroll, 0, 1);
  const idx = Math.min(span - 1, Math.floor(clamped * span));
  const localT = clamped * span - idx;
  return lerpPose(homeStops[idx], homeStops[idx + 1], localT);
}

export function CoordinationSculpture({ route }: { route: string }) {
  const rootRef = useRef<Group>(null);
  const introRef = useRef(0);
  const ribbonRefs = useRef<(Group | null)[]>([]);
  const { size } = useThree();
  const isDesktop = size.width >= 960;

  const geometries = useMemo(() => {
    return RIBBON_SPECS.map((spec) => {
      const pts: Vector3[] = [];
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const waist = 1 - Math.sin(t * Math.PI) * 0.52;
        const flare = Math.pow(Math.abs(t - 0.5) * 2, 1.8) * 0.45;
        const r = spec.radius * waist + flare * 0.35;
        const angle = spec.phase + t * Math.PI * 2 * spec.turns;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r * 0.72;
        const y = (t - 0.5) * spec.height;
        pts.push(new Vector3(x, y, z));
      }
      const curve = new CatmullRomCurve3(pts);
      return createRibbonGeometry(curve, spec.width, spec.thickness, 150, spec.twist);
    });
  }, []);

  useEffect(() => () => geometries.forEach((g) => g.dispose()), [geometries]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(0.05, delta);
    const t = clock.elapsedTime;
    const transitioning = stageStore.transitionActive;
    const pose = getTargetPose(route, stageStore.scroll, isDesktop);

    introRef.current = MathUtils.damp(introRef.current, 1, 2.2, dt);
    const intro = introRef.current;

    if (rootRef.current) {
      if (transitioning) {
        // Centered miniature 3D loading showcase reusing the exact approved metallic sculpture
        const miniScale = isDesktop ? 0.62 : 0.48;
        rootRef.current.position.x = MathUtils.damp(rootRef.current.position.x, 0, 7.2, dt);
        rootRef.current.position.y = MathUtils.damp(rootRef.current.position.y, 0.22, 7.2, dt);
        rootRef.current.position.z = MathUtils.damp(rootRef.current.position.z, 0.8, 7.2, dt);
        rootRef.current.rotation.x = MathUtils.damp(rootRef.current.rotation.x, 0.18 + Math.sin(t * 1.4) * 0.12, 6.0, dt);
        rootRef.current.rotation.y += dt * 1.85;
        rootRef.current.rotation.z = MathUtils.damp(rootRef.current.rotation.z, -0.1, 6.0, dt);
        rootRef.current.scale.setScalar(MathUtils.damp(rootRef.current.scale.x, miniScale, 7.0, dt));
      } else {
        const px = stageStore.pointerX;
        const py = stageStore.pointerY;

        rootRef.current.position.x = MathUtils.damp(rootRef.current.position.x, pose.x, 3.4, dt);
        rootRef.current.position.y = MathUtils.damp(
          rootRef.current.position.y,
          pose.y + Math.sin(t * 0.42) * 0.06,
          3.4,
          dt,
        );
        rootRef.current.position.z = MathUtils.damp(rootRef.current.position.z, pose.z, 3.4, dt);

        rootRef.current.rotation.y = MathUtils.damp(
          rootRef.current.rotation.y,
          pose.ry + Math.sin(t * 0.24) * 0.08 + px * 0.28,
          3.6,
          dt,
        );
        rootRef.current.rotation.x = MathUtils.damp(
          rootRef.current.rotation.x,
          pose.rx + Math.cos(t * 0.18) * 0.04 - py * 0.16,
          3.6,
          dt,
        );
        rootRef.current.rotation.z = MathUtils.damp(
          rootRef.current.rotation.z,
          pose.rz + Math.sin(t * 0.15) * 0.025,
          3.6,
          dt,
        );

        const s = pose.scale * (0.72 + intro * 0.28);
        rootRef.current.scale.setScalar(MathUtils.damp(rootRef.current.scale.x, s, 3.6, dt));
      }
    }

    for (let i = 0; i < RIBBON_SPECS.length; i++) {
      const g = ribbonRefs.current[i];
      if (!g) continue;
      const spec = RIBBON_SPECS[i];
      const spread = transitioning ? 0.04 : pose.spread + (1 - intro) * 0.55;
      g.position.x = MathUtils.damp(g.position.x, spec.spreadDir[0] * spread, 5.2, dt);
      g.position.y = MathUtils.damp(g.position.y, spec.spreadDir[1] * spread, 5.2, dt);
      g.position.z = MathUtils.damp(g.position.z, spec.spreadDir[2] * spread, 5.2, dt);
    }
  });

  return (
    <group ref={rootRef} position={[2.35, 0.05, 0]} scale={0.72}>
      {RIBBON_SPECS.map((spec, idx) => (
        <group
          key={spec.id}
          ref={(el) => {
            ribbonRefs.current[idx] = el;
          }}
        >
          <mesh geometry={geometries[idx]} castShadow={false} receiveShadow={false}>
            <meshPhysicalMaterial
              color={spec.color}
              metalness={spec.metalness}
              roughness={spec.roughness}
              clearcoat={spec.clearcoat}
              clearcoatRoughness={0.14}
              envMapIntensity={2.2}
              emissive={spec.emissive}
              emissiveIntensity={spec.emissiveIntensity}
              side={DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
