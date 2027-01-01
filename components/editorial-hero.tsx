"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { CameraMotion } from "./hero-stage";

const HeroStage=dynamic(()=>import("./hero-stage"),{ssr:false});

export function EditorialHero() {
  const hero=useRef<HTMLElement>(null);
  const visual=useRef<HTMLDivElement>(null);
  const draw=useRef<(()=>void)|null>(null);
  const motion=useRef<CameraMotion>({progress:0,x:0,y:0});
  const [enabled,setEnabled]=useState(false);
  const [compact,setCompact]=useState(true);
  const [ready,setReady]=useState(false);

  useEffect(()=>{
    const element=hero.current;
    if (!element) return;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const narrow=matchMedia("(max-width: 850px)");
    const lowPower=(navigator.hardwareConcurrency||8)<=4;
    const update=()=>{
      setCompact(narrow.matches||lowPower);
      setEnabled(!reduced.matches);
    };
    update();
    reduced.addEventListener("change",update);
    narrow.addEventListener("change",update);
    let disposed=false;
    let cleanup:(()=>void)|undefined;
    void Promise.all([import("gsap"),import("gsap/ScrollTrigger")]).then(([{gsap},{ScrollTrigger}])=>{
      if (disposed) return;
      gsap.registerPlugin(ScrollTrigger);
      const media=gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)",()=>{
        const travel=gsap.to(motion.current,{
          progress:1,ease:"none",onUpdate:()=>draw.current?.(),
          scrollTrigger:{
            trigger:element,
            start:()=>"top "+getComputedStyle(document.documentElement).getPropertyValue("--header-height").trim(),
            end:()=>"+="+Math.max(260,element.offsetHeight-(visual.current?.parentElement?.clientHeight??element.offsetHeight)),
            scrub:.65,
          },
        });
        return ()=>{ travel.kill(); motion.current.progress=0; draw.current?.(); };
      });
      cleanup=()=>media.revert();
    }).catch(()=>{});
    return ()=>{
      disposed=true;
      cleanup?.();
      reduced.removeEventListener("change",update);
      narrow.removeEventListener("change",update);
    };
  },[]);

  return <section className="cinematic-hero" ref={hero}>
    <div className="cinematic-frame">
      <div className="cinematic-world" ref={visual} aria-hidden="true"
        onPointerMove={event=>{
          if(event.pointerType!=="mouse"||compact||!visual.current) return;
          const bounds=visual.current.getBoundingClientRect();
          motion.current.x=(event.clientX-bounds.left)/bounds.width-.5;
          motion.current.y=(event.clientY-bounds.top)/bounds.height-.5;
          draw.current?.();
        }}
        onPointerLeave={()=>{motion.current.x=0;motion.current.y=0;draw.current?.();}}>
        <div className="cinematic-poster"><div className="poster-arch"/><div className="poster-mark"><img src="/monogram.webp" alt=""/></div></div>
        {enabled&&<div className={"cinematic-canvas"+(ready?" ready":"")}><HeroStage motion={motion} draw={draw} onReady={setReady} compact={compact}/></div>}
      </div>
      <div className="cinematic-shade"/>
      <div className="wrap cinematic-layout">
        <div className="cinematic-copy">
          <p className="eyebrow">EVENT STAFFING · VADODARA, GUJARAT</p>
          <h1>The people<br/>behind the<br/><em>occasion.</em></h1>
          <p className="hero-description">Staffing for weddings, corporate events and festivals across Gujarat.</p>
          <div className="actions">
            <Link className="button" href="/hire">Hire Event Staff <ArrowUpRight size={18}/></Link>
            <Link className="editorial-link" href="/join">Join Our Team <ArrowUpRight size={17}/></Link>
          </div>
        </div>
        <a className="cinematic-scroll" href="#pathways" aria-label="Explore staffing services"><ArrowDown size={17}/> Explore staffing</a>
      </div>
    </div>
  </section>;
}
