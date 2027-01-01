"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ExtrudeGeometry, MathUtils, type Group } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import paths from "../monogram-paths.json";
import { stageStore } from "./stage-store";

type EmblemPose = {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
};

function getRoutePose(route: string, scroll: number, isDesktop: boolean): EmblemPose {
  const si = stageStore.serviceIndex;

  if (!isDesktop) {
    if (route === "/") {
      const pull = MathUtils.smoothstep(scroll, 0, 0.35);
      return {
        x: 0,
        y: -2.08 + pull * 0.35,
        z: -1.0 - pull * 1.4,
        rx: 0.06 + pull * 0.12,
        ry: -0.18 - pull * 0.32,
        rz: 0,
        scale: 0.44 * (1 - pull * 0.16),
      };
    }
    if (route === "/gallery") {
      return { x: 0, y: 0.3, z: -2.9, rx: 0.1, ry: 0.2 + scroll * 0.4, rz: 0, scale: 0.4 };
    }
    return {
      x: 0.55,
      y: -1.75 + scroll * 0.45,
      z: -2.6,
      rx: 0.14,
      ry: -0.25 + scroll * 0.35,
      rz: 0,
      scale: 0.38,
    };
  }

  switch (route) {
    case "/about":
      return {
        x: 2.35,
        y: 0.18 + scroll * 0.28,
        z: -0.75,
        rx: 0.04 + scroll * 0.14,
        ry: 0.38 - scroll * 0.42,
        rz: 0.03,
        scale: 0.78,
      };
    case "/services":
      return {
        x: 2.5,
        y: 0.22 + (si % 2 === 0 ? 0.08 : -0.08),
        z: -0.9,
        rx: 0.08 + (si % 3) * 0.05,
        ry: -0.32 + si * 0.18,
        rz: -0.03 + (si % 2) * 0.06,
        scale: 0.76,
      };
    case "/gallery":
      return {
        x: 0,
        y: 0.12,
        z: -2.65,
        rx: 0.12,
        ry: -0.22 + scroll * 0.52,
        rz: 0,
        scale: 0.76,
      };
    case "/join":
      return {
        x: 2.38,
        y: 0.3 + scroll * 0.22,
        z: -1.0,
        rx: -0.08,
        ry: -0.36 + scroll * 0.32,
        rz: -0.02,
        scale: 0.74,
      };
    case "/contact":
    case "/hire":
      return {
        x: 2.48,
        y: -0.1 + scroll * 0.18,
        z: -1.25,
        rx: 0.08,
        ry: -0.24 + scroll * 0.24,
        rz: 0.02,
        scale: 0.72,
      };
    case "/locations":
    case "/opportunities":
      return {
        x: 2.4,
        y: 0.2 + scroll * 0.2,
        z: -1.1,
        rx: 0.06,
        ry: 0.3 - scroll * 0.28,
        rz: 0,
        scale: 0.75,
      };
    default: {
      // Exact approved Homepage Hero pose
      const pull = MathUtils.smoothstep(scroll, 0, 0.35);
      return {
        x: 1.72 + pull * 0.55,
        y: 0.14 + pull * 0.45,
        z: 0.2 - pull * 1.45,
        rx: 0.06 + pull * 0.12,
        ry: -0.18 - pull * 0.35,
        rz: 0,
        scale: 0.88 * (1 - pull * 0.16),
      };
    }
  }
}

/**
 * Shared luxury 3D Dev Satya DS emblem built once from components/monogram-paths.json
 * and reused across all public routes with unique poses, lighting angles, and scroll response.
 */
export function DevSatyaEmblem3D({ route }: { route: string }) {
  const rootRef = useRef<Group>(null);
  const introRef = useRef(0);
  const { size } = useThree();
  const isDesktop = size.width >= 960;

  const { navyGeo, goldGeo } = useMemo(() => {
    const loader = new SVGLoader();
    const parseExtrude = (d: string, depth: number, bevelThickness: number, bevelSize: number) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`;
      const parsed = loader.parse(svg);
      const shapes = parsed.paths.flatMap((p) => SVGLoader.createShapes(p));
      return new ExtrudeGeometry(shapes, {
        depth,
        bevelEnabled: true,
        bevelThickness,
        bevelSize,
        bevelSegments: 5,
        curveSegments: 36,
      });
    };

    return {
      navyGeo: parseExtrude(paths.navy, 20, 2.4, 1.45),
      goldGeo: parseExtrude(paths.gold, 22, 2.6, 1.55),
    };
  }, []);

  useEffect(() => {
    return () => {
      navyGeo.dispose();
      goldGeo.dispose();
    };
  }, [navyGeo, goldGeo]);

  useFrame(({ clock }, delta) => {
    if (!rootRef.current) return;
    const dt = Math.min(0.05, delta);
    const t = clock.elapsedTime;
    const pose = getRoutePose(route, stageStore.scroll, isDesktop);
    const px = stageStore.pointerX;
    const py = stageStore.pointerY;

    introRef.current = MathUtils.damp(introRef.current, 1, 2.3, dt);
    const intro = introRef.current;

    const floatAmp = route === "/" ? 0.08 : 0.055;
    const swayAmp = route === "/" ? 0.14 : 0.09;

    rootRef.current.position.x = MathUtils.damp(rootRef.current.position.x, pose.x, 3.6, dt);
    rootRef.current.position.y = MathUtils.damp(
      rootRef.current.position.y,
      pose.y + Math.sin(t * 0.58) * floatAmp,
      3.6,
      dt,
    );
    rootRef.current.position.z = MathUtils.damp(rootRef.current.position.z, pose.z, 3.6, dt);

    rootRef.current.rotation.y = MathUtils.damp(
      rootRef.current.rotation.y,
      pose.ry + Math.sin(t * 0.32) * swayAmp + px * 0.28,
      3.8,
      dt,
    );
    rootRef.current.rotation.x = MathUtils.damp(
      rootRef.current.rotation.x,
      pose.rx + Math.cos(t * 0.24) * 0.045 - py * 0.16,
      3.8,
      dt,
    );
    rootRef.current.rotation.z = MathUtils.damp(
      rootRef.current.rotation.z,
      pose.rz + Math.sin(t * 0.22) * 0.02,
      3.8,
      dt,
    );

    const finalScale = pose.scale * (0.76 + intro * 0.24);
    rootRef.current.scale.setScalar(MathUtils.damp(rootRef.current.scale.x, finalScale, 3.8, dt));
  });

  const unitScale = 0.0112;

  return (
    <group ref={rootRef} position={[1.72, 0.14, 0.2]} scale={0.7}>
      <group
        scale={[unitScale, -unitScale, unitScale]}
        position={[(-paths.width * unitScale) / 2, (paths.height * unitScale) / 2, -0.11]}
      >
        <mesh geometry={navyGeo} castShadow={false} receiveShadow={false}>
          <meshPhysicalMaterial
            color="#2650d6"
            metalness={0.78}
            roughness={0.18}
            clearcoat={0.95}
            clearcoatRoughness={0.1}
            envMapIntensity={2.6}
            emissive="#0c2685"
            emissiveIntensity={0.16}
          />
        </mesh>

        <mesh geometry={goldGeo} position={[0, 0, 1.5]} castShadow={false} receiveShadow={false}>
          <meshPhysicalMaterial
            color="#D4AF37"
            metalness={0.96}
            roughness={0.14}
            clearcoat={0.78}
            clearcoatRoughness={0.1}
            envMapIntensity={3.0}
            emissive="#996515"
            emissiveIntensity={0.12}
          />
        </mesh>
      </group>
    </group>
  );
}
