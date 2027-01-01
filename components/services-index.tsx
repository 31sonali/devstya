"use client";

import {useState} from "react";
import Link from "next/link";
import {ArrowRight,ArrowUpRight} from "lucide-react";

export function ServicesIndex({items}:{items:string[][]}) {
  const [selected,setSelected]=useState(0);
  if(!items.length) return null;
  const [title,description]=items[selected] || items[0];
  const href=(name:string)=>"/hire?service="+encodeURIComponent(name);
  return <div className="service-index">
    <div className="service-index-options" aria-label="Staffing services">
      {items.map(([name],index)=><button type="button" key={name} aria-pressed={index===selected} onClick={()=>setSelected(index)}>
        <span>{String(index+1).padStart(2,"0")}</span>{name}<ArrowRight size={17}/>
      </button>)}
    </div>
    <div className="service-index-detail" aria-live="polite">
      <span className="eyebrow">STAFFING SERVICE</span><h3>{title}</h3><p>{description}</p>
      <Link className="button" href={href(title)}>Request Staff <ArrowUpRight size={16}/></Link>
    </div>
    <div className="service-index-mobile">
      {items.map(([name,copy],index)=><details key={name} open={index===0||undefined}>
        <summary><span>{String(index+1).padStart(2,"0")}</span>{name}<ArrowRight size={17}/></summary>
        <p>{copy}</p><Link className="text-link" href={href(name)}>Request Staff <ArrowUpRight size={16}/></Link>
      </details>)}
    </div>
  </div>;
}
