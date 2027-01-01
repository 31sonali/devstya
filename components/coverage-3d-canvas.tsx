"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  ExtrudeGeometry,
  MathUtils,
  QuadraticBezierCurve3,
  TubeGeometry,
  Vector3,
  type Group,
  type Mesh,
} from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import boundary from "../lib/gujarat.json";
import { ErrorBoundary } from "./motion-boundary";

export type MapCity = {
  name: string;
  lon: number;
  lat: number;
  isBase?: boolean;
};

const SVG_W = 730;
const SVG_H = 535;
const SCALE = 0.0115;

// Convert Natural Earth SVG coordinates (top-down) into centered Three.js coordinates
function toWorld(lon: number, lat: number): [number, number] {
  const sx = (lon - 68) * 100 + 18;
  const sy = (24.8 - lat) * 110 + 15;
  return [(sx - SVG_W / 2) * SCALE, (SVG_H / 2 - sy) * SCALE];
}

function GujaratMapMesh({
  cities,
  selectedCity,
  onSelect,
}: {
  cities: MapCity[];
  selectedCity: string;
  onSelect: (name: string) => void;
}) {
  const groupRef = useRef<Group>(null);
  const pulseRefs = useRef<(Mesh | null)[]>([]);
  const pointerRef = useRef({ x: 0, y: 0 });

  const mapGeo = useMemo(() => {
    const loader = new SVGLoader();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${boundary}"/></svg>`;
    const parsed = loader.parse(svg);
    const shapes = parsed.paths.flatMap((p) => SVGLoader.createShapes(p));
    return new ExtrudeGeometry(shapes, {
      depth: 22,
      bevelEnabled: true,
      bevelThickness: 3.4,
      bevelSize: 2.2,
      bevelSegments: 4,
      curveSegments: 16,
    });
  }, []);

  const arcs = useMemo(() => {
    const base = cities.find((c) => c.isBase) || cities[0];
    const [bx, by] = toWorld(base.lon, base.lat);
    return cities
      .filter((c) => c.name !== base.name)
      .map((city) => {
        const [tx, ty] = toWorld(city.lon, city.lat);
        const midX = (bx + tx) / 2;
        const midY = (by + ty) / 2;
        const dist = Math.hypot(tx - bx, ty - by);
        const curve = new QuadraticBezierCurve3(
          new Vector3(bx, by, 0.34),
          new Vector3(midX, midY, 0.34 + Math.min(1.4, dist * 0.32 + 0.38)),
          new Vector3(tx, ty, 0.34),
        );
        return { name: city.name, geo: new TubeGeometry(curve, 36, 0.02, 8, false) };
      });
  }, [cities]);

  useEffect(() => {
    return () => {
      mapGeo.dispose();
      arcs.forEach((a) => a.geo.dispose());
    };
  }, [mapGeo, arcs]);

  useFrame(({ clock, pointer }, delta) => {
    const dt = Math.min(0.05, delta);
    const t = clock.elapsedTime;
    pointerRef.current.x = MathUtils.damp(pointerRef.current.x, pointer.x, 3.2, dt);
    pointerRef.current.y = MathUtils.damp(pointerRef.current.y, pointer.y, 3.2, dt);

    if (groupRef.current) {
      // Gentle museum-piece tilt + smooth mouse-responsive perspective
      groupRef.current.rotation.x = -0.62 + pointerRef.current.y * 0.14;
      groupRef.current.rotation.y = 0.08 + Math.sin(t * 0.25) * 0.03 + pointerRef.current.x * 0.18;
      groupRef.current.position.y = -0.15 + Math.sin(t * 0.5) * 0.04;
    }

    pulseRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const city = cities[i];
      const active = city?.name === selectedCity;
      const pulse = 1 + Math.sin(t * 2.8 + i * 0.7) * (active ? 0.32 : 0.18);
      mesh.scale.setScalar(active ? pulse * 1.25 : pulse);
    });
  });

  return (
    <group ref={groupRef} position={[0, -0.15, 0]}>
      {/* Extruded geographically accurate Gujarat landmass */}
      <group
        scale={[SCALE, -SCALE, SCALE]}
        position={[(-SVG_W / 2) * SCALE, (SVG_H / 2) * SCALE, 0]}
      >
        <mesh geometry={mapGeo}>
          {/* Material 0: Front/Back Royal Blue metallic; Material 1: Golden-brown beveled edge */}
          <meshPhysicalMaterial
            attach="material-0"
            color="#1c44b8"
            metalness={0.72}
            roughness={0.24}
            clearcoat={0.88}
            clearcoatRoughness={0.14}
            envMapIntensity={2.2}
          />
          <meshPhysicalMaterial
            attach="material-1"
            color="#b37b1d"
            metalness={0.92}
            roughness={0.22}
            clearcoat={0.6}
            envMapIntensity={2.6}
          />
        </mesh>
      </group>

      {/* Curved golden coverage arcs from Vadodara to confirmed service cities */}
      {arcs.map((arc) => {
        const active = arc.name === selectedCity;
        return (
          <mesh key={arc.name} geometry={arc.geo}>
            <meshStandardMaterial
              color={active ? "#00BFFF" : "#D4AF37"}
              emissive={active ? "#00BFFF" : "#996515"}
              emissiveIntensity={active ? 0.95 : 0.35}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        );
      })}

      {/* Interactive 3D Location Markers */}
      {cities.map((city, idx) => {
        const [wx, wy] = toWorld(city.lon, city.lat);
        const active = city.name === selectedCity;
        return (
          <group
            key={city.name}
            position={[wx, wy, 0.32]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(city.name);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              onSelect(city.name);
            }}
          >
            {/* Glowing pulse ring */}
            <mesh
              ref={(el) => {
                pulseRefs.current[idx] = el;
              }}
            >
              <ringGeometry args={[0.11, 0.16, 28]} />
              <meshBasicMaterial
                color={active ? "#00BFFF" : "#E8C98A"}
                transparent
                opacity={active ? 0.9 : 0.55}
              />
            </mesh>
            {/* Solid metallic pin */}
            <mesh position={[0, 0, city.isBase ? 0.14 : 0.08]}>
              <sphereGeometry args={[city.isBase ? 0.11 : active ? 0.095 : 0.075, 20, 20]} />
              <meshStandardMaterial
                color={active ? "#00BFFF" : "#FFF8E7"}
                emissive={active ? "#00BFFF" : "#D4AF37"}
                emissiveIntensity={active ? 1.1 : 0.55}
                metalness={0.8}
                roughness={0.18}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default function GujaratMap3D({
  cities,
  selectedCity,
  onSelect,
}: {
  cities: MapCity[];
  selectedCity: string;
  onSelect: (name: string) => void;
}) {
  return (
    <div className="ds-map-3d-canvas" aria-hidden="true">
      <ErrorBoundary fallback={null}>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.4, 8.6], fov: 38, near: 0.1, far: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={0.55} color="#dce8ff" />
          <directionalLight position={[5, 7, 8]} intensity={2.2} color="#FFF8E7" />
          <directionalLight position={[-6, 2, 4]} intensity={1.3} color="#00BFFF" />
          <pointLight position={[0, 3, 4]} intensity={20} distance={14} color="#E8C98A" />
          <Environment resolution={64} frames={1}>
            <Lightformer form="rect" intensity={3} color="#FFF8E7" position={[3, 4, 6]} scale={[8, 4, 1]} />
            <Lightformer form="rect" intensity={2.4} color="#00BFFF" position={[-6, 2, 0]} scale={[4, 8, 1]} />
            <Lightformer form="rect" intensity={2.8} color="#D4AF37" position={[6, 0, 2]} scale={[5, 6, 1]} />
          </Environment>
          <Suspense fallback={null}>
            <GujaratMapMesh cities={cities} selectedCity={selectedCity} onSelect={onSelect} />
          </Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}
