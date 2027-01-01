"use client";

import {useEffect,useId,useRef,useState,type PointerEvent} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowRight,ArrowUpRight,Expand,X} from "lucide-react";
import {events} from "../lib/content";

const planner=["Submit your event requirements.","Discuss staffing needs with Dev Satya.","Review staff availability.","Confirm reporting and event details.","Receive event-day support."];
const worker=["Complete the registration form.","Hear from Dev Satya.","Discuss suitable opportunities.","Confirm your availability.","Attend the assigned event."];

export function Process() {
  const [staff,setStaff]=useState(false);
  return <section className="section wrap process-spread">
    <div><p className="eyebrow">THE PROCESS</p><h2>From enquiry<br/>to <em>event day.</em></h2>
      <div className="tabs" aria-label="Choose a process">
        <button aria-pressed={!staff} onClick={()=>setStaff(false)}>Event planners</button>
        <button aria-pressed={staff} onClick={()=>setStaff(true)}>Event staff</button>
      </div>
    </div>
    <ol className="process" aria-live="polite">{(staff?worker:planner).map((step,i)=><li key={step}><span>{String(i+1).padStart(2,"0")}</span>{step}</li>)}</ol>
  </section>;
}

export type GalleryMedia = {id:string;title:string;description:string;url:string;type:"image"|"video";captions?:string;category?:string;source?:string};
const scenes=["wedding","wedding","corporate","corporate","festival","festival","corporate","wedding","festival","team"];
const illustrations:GalleryMedia[]=events.map((title,index)=>({id:title,title,description:"Illustrative imagery for "+title,url:"/stage-"+scenes[index]+".webp",type:"image",category:title}));

function Media({item,dialog=false}:{item:GalleryMedia;dialog?:boolean}) {
  return item.type==="video" ? <video controls preload="metadata" src={item.url} aria-label={item.description||item.title}>
    {item.captions&&<track kind="captions" src={item.captions} srcLang="en" label="English"/>}
  </video> : <img src={item.url} alt={item.description||item.title} draggable={false} loading={dialog?"eager":"lazy"}/>;
}

export function Gallery({media=[],overview=false}:{media?:GalleryMedia[];overview?:boolean}) {
  const [published,setPublished]=useState(media.length>0);
  const [filter,setFilter]=useState("");
  const [selected,setSelected]=useState(0);
  const [expanded,setExpanded]=useState(false);
  const register=useId();
  const dialog=useRef<HTMLDialogElement>(null);
  const picture=useRef<HTMLDivElement>(null);
  const gesture=useRef<{x:number;y:number}|null>(null);
  const catalogue=published?media:overview?illustrations.filter((_,index)=>[0,2,4].includes(index)):illustrations;
  const categories=[...new Set(catalogue.map(item=>item.category||item.title))];
  const filtered=catalogue.filter(item=>!filter||(item.category||item.title)===filter);
  const items=filtered.length?filtered:catalogue;
  const item=items[Math.min(selected,items.length-1)];

  useEffect(()=>{
    if(!picture.current||matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled=false;
    let cleanup:(()=>void)|undefined;
    void import("gsap").then(({gsap})=>{
      if(cancelled||!picture.current) return;
      const context=gsap.context(()=>{
        const photo=picture.current?.querySelector("img");
        if(photo) gsap.fromTo(photo,{scale:1.055,opacity:.74},{scale:1,opacity:1,duration:.55,ease:"power2.out",clearProps:"transform,opacity"});
      },picture.current);
      cleanup=()=>context.revert();
    }).catch(()=>{});
    return ()=>{cancelled=true;cleanup?.();};
  },[item?.id]);

  function move(delta:number) { if(items.length) setSelected(index=>(index+delta+items.length)%items.length); }
  function keyboard(event:React.KeyboardEvent) {
    if(event.target instanceof HTMLVideoElement||event.target instanceof HTMLSelectElement) return;
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();move(event.key==="ArrowLeft"?-1:1);}
  }
  function drag(event:PointerEvent<HTMLDivElement>) {
    if(!event.isPrimary||event.button!==0||event.target instanceof HTMLVideoElement) return;
    gesture.current={x:event.clientX,y:event.clientY};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function release(event:PointerEvent<HTMLDivElement>) {
    if(!gesture.current) return;
    const {x,y}=gesture.current;
    const dx=event.clientX-x;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(event.clientY-y)*1.2) move(dx<0?1:-1);
    gesture.current=null;
  }
  if(!item) return null;
  const enquiry="/hire"+(item.category&&events.includes(item.category)?"?event="+encodeURIComponent(item.category):"");
  return <div className="portrait-gallery" onKeyDown={keyboard}>
    <div className="gallery-view">
      <div className="gallery-picture" ref={picture} onPointerDown={drag} onPointerUp={release} onPointerCancel={()=>{gesture.current=null;}}>
        <Media key={item.id} item={item}/>
      </div>
      <div className="gallery-view-index" aria-hidden="true">{String(selected+1).padStart(2,"0")} <span>/ {String(items.length).padStart(2,"0")}</span></div>
      <button className="gallery-expand" type="button" onClick={()=>{picture.current?.querySelector("video")?.pause();dialog.current?.showModal();setExpanded(true);}} aria-label="Open full-screen gallery"><Expand size={20}/></button>
    </div>
    <div className="gallery-editorial">
      <div>
        <p className="eyebrow">{item.source?"FROM @DEVSATYA_EVENTS":published?"PUBLISHED EVENT MEDIA":"ILLUSTRATIVE EVENT IMAGERY"}</p>
        <h3 aria-live="polite">{item.title}</h3>
        {published&&item.description&&<p>{item.description}</p>}{item.source&&<p><a className="text-link" href={item.source} target="_blank" rel="noopener noreferrer">View original post <ArrowUpRight size={16}/></a></p>}
        <Link className="text-link" href={enquiry}>Request Staff <ArrowUpRight size={17}/></Link>
      </div>
      <div className="gallery-settings">
        {media.length>0&&!overview&&<div className="tabs" aria-label="Image collection">
          <button aria-pressed={published} onClick={()=>{setPublished(true);setFilter("");setSelected(0);}}>Event media</button>
          <button aria-pressed={!published} onClick={()=>{setPublished(false);setFilter("");setSelected(0);}}>Event categories</button>
        </div>}
        {!overview&&<label className="gallery-filter">Filter by category
          <select value={filter} onChange={event=>{setFilter(event.target.value);setSelected(0);}}><option value="">All categories</option>{categories.map(category=><option key={category}>{category}</option>)}</select>
        </label>}
        <div className="arrows"><button type="button" disabled={items.length<2} aria-label="Previous event" onClick={()=>move(-1)}><ArrowLeft size={20}/></button>
          <button type="button" disabled={items.length<2} aria-label="Next event" onClick={()=>move(1)}><ArrowRight size={20}/></button></div>
      </div>
    </div>
    <dialog className="lightbox" ref={dialog} aria-labelledby={register} onClose={()=>setExpanded(false)}>
      <button className="close-dialog" type="button" aria-label="Close gallery" onClick={()=>dialog.current?.close()}><X/></button>
      <div className="lightbox-media" onPointerDown={drag} onPointerUp={release} onPointerCancel={()=>{gesture.current=null;}}>
        {expanded&&<Media key={item.id} item={item} dialog/>}
      </div>
      <div className="lightbox-info"><h3 id={register}>{item.title}</h3><div className="arrows">
        <button type="button" disabled={items.length<2} aria-label="Previous image" onClick={()=>move(-1)}><ArrowLeft size={20}/></button>
        <button type="button" disabled={items.length<2} aria-label="Next image" onClick={()=>move(1)}><ArrowRight size={20}/></button>
      </div></div>
    </dialog>
  </div>;
}
