"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial, PointMaterial, Points } from "@react-three/drei";
import { ExtrudeGeometry, MathUtils, Shape, Vector3, type Group } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import { ErrorBoundary } from "./motion-boundary";
import paths from "./monogram-paths.json";

export type CameraMotion = { progress: number; x: number; y: number };

function useExtrusions() {
  const geometries = useMemo(() => {
    const markup = '<svg xmlns="http://www.w3.org/2000/svg"><path d="' + paths.navy + '"/><path d="' + paths.gold + '"/></svg>';
    return new SVGLoader().parse(markup).paths.map(path => new ExtrudeGeometry(
      SVGLoader.createShapes(path), {
        depth: 16,
        bevelEnabled: true,
        bevelThickness: 2.2,
        bevelSize: 1.35,
        bevelSegments: 5,
        curveSegments: 32,
      },
    ));
  }, []);
  useEffect(() => () => geometries.forEach(geometry => geometry.dispose()), [geometries]);
  return geometries;
}

function Monogram({ group }: { group: RefObject<Group | null> }) {
  const [navy, gold] = useExtrusions();
  return <group ref={group} position={[0,.26,.24]}>
    <group scale={[.0107,-.0107,.0107]} position={[-paths.width*.00535,paths.height*.00535,0]}>
      <mesh geometry={navy}>
        <meshPhysicalMaterial color="#163578" metalness={0.55} roughness={0.18} clearcoat={0.9} clearcoatRoughness={0.12} envMapIntensity={2.6}/>
      </mesh>
      <mesh geometry={gold} position={[0,0,1.8]}>
        <meshPhysicalMaterial color="#f2c96d" metalness={0.88} roughness={0.16} clearcoat={0.65} clearcoatRoughness={0.14} envMapIntensity={2.8}/>
      </mesh>
    </group>
  </group>;
}

const ribs = [-.9,-4.3,-7.7,-11.1,-14.5];
const floorLines = [-4,-2.66,-1.33,0,1.33,2.66,4];

function Hall({ compact }: {compact: boolean}) {
  const arch = useMemo(() => {
    const path = new Shape();
    path.moveTo(3.2,0);
    path.absarc(0,0,3.2,0,Math.PI,false);
    path.lineTo(-2.94,0);
    path.absarc(0,0,2.94,Math.PI,0,true);
    path.lineTo(3.2,0);
    return new ExtrudeGeometry(path,{depth:.32,bevelEnabled:true,bevelSize:.035,bevelThickness:.045,bevelSegments:2,curveSegments:30});
  },[]);
  useEffect(() => () => arch.dispose(),[arch]);
  return <>
    {ribs.map((z,index) => <group key={z} position={[0,1.06,z]}>
      <mesh geometry={arch}>
        <meshStandardMaterial color={index%2 ? "#21415c" : "#274b64"} metalness={.34} roughness={.41}/>
      </mesh>
      <mesh position={[0,.008,-.024]}><torusGeometry args={[2.96,.022,8,58,Math.PI]}/><meshStandardMaterial color="#d0a85e" metalness={.8} roughness={.37} emissive="#d0a85e" emissiveIntensity={.21}/></mesh>
      {[-1,1].map(side => <group key={side} position={[side*3.07,-1.76,.14]}>
        <mesh><boxGeometry args={[.26,3.55,.34]}/><meshStandardMaterial color="#1b334b" metalness={.57} roughness={.36}/></mesh>
        <mesh position={[-side*.103,0,.202]}><boxGeometry args={[.023,3.54,.026]}/><meshStandardMaterial color="#c49c54" metalness={.75} roughness={.35} emissive="#b28338" emissiveIntensity={.19}/></mesh>
        <mesh position={[side*.12,-1.7,0]}><boxGeometry args={[.57,.16,.68]}/><meshStandardMaterial color="#1d354a" roughness={.7}/></mesh>
      </group>)}
    </group>)}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-2.53,-5]}>
      <planeGeometry args={[30,40]}/>
      {compact ? <meshStandardMaterial color="#122738" metalness={.6} roughness={.46}/> :
        <MeshReflectorMaterial color="#112436" metalness={.65} roughness={.43} resolution={256} mirror={.38}
          mixStrength={1.1} mixBlur={1.6} blur={[180,70]} depthScale={.38} minDepthThreshold={.4} maxDepthThreshold={1.1}/>}
    </mesh>
    {floorLines.map(x => <mesh key={x} position={[x,-2.524,-6]}><boxGeometry args={[.014,.006,23]}/><meshStandardMaterial color="#6f6043" metalness={.6} roughness={.44}/></mesh>)}
    <mesh position={[0,-2.45,.1]}><cylinderGeometry args={[1.75,1.84,.15,72]}/><meshStandardMaterial color="#19324a" metalness={.66} roughness={.39}/></mesh>
    <mesh position={[0,-2.36,.1]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[1.64,.016,8,72]}/><meshStandardMaterial color="#d0a85e" metalness={.8} roughness={.3}/></mesh>
    <mesh position={[0,1,-18]}><planeGeometry args={[14,10]}/><meshStandardMaterial color="#112334" roughness={.9}/></mesh>
  </>;
}

function DustMotes({ compact }: { compact: boolean }) {
  const positions = useMemo(() => {
    const count = compact ? 90 : 220;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (((Math.sin(i * 19.31) * 43758.5453) % 1) * 2 - 1) * 6.5;
      arr[i * 3 + 1] = (((Math.sin(i * 41.73) * 43758.5453) % 1) * 2 - 1) * 3.8 + 0.4;
      arr[i * 3 + 2] = (((Math.sin(i * 73.19) * 43758.5453) % 1) * 2 - 1) * 9 - 4;
    }
    return arr;
  }, [compact]);
  return (
    <Points positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial transparent color="#f3d285" size={compact ? 0.035 : 0.042} sizeAttenuation depthWrite={false} opacity={0.55} />
    </Points>
  );
}

function Scene({ motion, onReady, compact }: { motion: RefObject<CameraMotion>; onReady: (ready:boolean)=>void; compact:boolean }) {
  const brand = useRef<Group>(null);
  const target = useMemo(() => new Vector3(), []);
  const first = useRef(true);
  useFrame(({ camera, invalidate }, delta) => {
    const { progress, x, y } = motion.current;
    const travel = MathUtils.smoothstep(progress, 0, 1);
    const swing = compact ? .68 : 2.2;
    const nextX = -.28 + swing * travel + x * .25;
    const nextY = .74 - travel * .46 - y * .16;
    const nextZ = (compact ? 11.8 : 10.9) - travel * (compact ? 1.2 : 2.8);
    const damp = (a:number,b:number) => first.current ? b : MathUtils.damp(a,b,7,delta);
    camera.position.set(damp(camera.position.x,nextX),damp(camera.position.y,nextY),damp(camera.position.z,nextZ));
    target.set(0,.36 + travel*.12,-.18);
    camera.lookAt(target);
    if (brand.current) {
      brand.current.rotation.y = -.12 + .41*travel + .12*x;
      brand.current.rotation.x = .02 + .07*travel;
    }
    if (Math.abs(nextX-camera.position.x)+Math.abs(nextY-camera.position.y)+Math.abs(nextZ-camera.position.z)>.007) invalidate();
    if (first.current) { first.current=false; onReady(true); }
  });
  return <>
    <color attach="background" args={["#07131f"]}/>
    <fog attach="fog" args={["#081622",9,25]}/>
    <ambientLight intensity={.67}/>
    <directionalLight position={[1,2,8]} color="#ffe4ac" intensity={2.6}/>
    <directionalLight position={[-3,5,5]} color="#fff0d1" intensity={2.7}/>
    <directionalLight position={[4,1,1]} color="#a3c9ed" intensity={1.9}/>
    <spotLight position={[0,4,-3]} intensity={160} distance={19} angle={.56} penumbra={.9} color="#dbc084"/>
    <Environment resolution={compact?64:128} frames={1}>
      <Lightformer form="rect" intensity={2.8} color="#ffebc1" position={[.6,1.8,7]} target={[0,.3,0]} scale={[8,4,1]}/>
      <Lightformer form="rect" intensity={4} color="#fff1d5" position={[-4,3,4]} target={[0,0,0]} scale={[5,3,1]}/>
      <Lightformer form="rect" intensity={3} color="#a3bfe3" position={[5,1,2]} target={[0,0,0]} scale={[2,6,1]}/>
      <Lightformer form="rect" intensity={3} color="#ffe3ae" position={[0,6,-2]} target={[0,0,0]} scale={[5,2,1]}/>
    </Environment>
    <Hall compact={compact}/>
    <DustMotes compact={compact}/>
    <Monogram group={brand}/>
  </>;
}

export default function HeroStage({ motion, draw, onReady, compact }: {
  motion:RefObject<CameraMotion>; draw:RefObject<(()=>void)|null>; onReady:(ready:boolean)=>void; compact:boolean;
}) {
  useEffect(() => () => {draw.current=null; onReady(false);},[draw,onReady]);
  return <ErrorBoundary fallback={null}>
    <Canvas frameloop="demand" dpr={compact?1.5:[1,2]} camera={{position:[0,.7,11],fov:compact?43:36}}
      gl={{antialias:true,alpha:false,powerPreference:compact?"low-power":"high-performance"}}
      fallback={null} onCreated={({gl,invalidate})=>{
        draw.current=invalidate;
        gl.domElement.addEventListener("webglcontextlost",()=>onReady(false));
        gl.domElement.addEventListener("webglcontextrestored",()=>{invalidate();onReady(true);});
      }}>
      <Suspense fallback={null}><Scene motion={motion} compact={compact} onReady={onReady}/></Suspense>
    </Canvas>
  </ErrorBoundary>;
}
