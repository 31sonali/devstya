"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X, MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AssistantChat } from "./assistant-chat";
import { nav } from "../lib/content";

export function Header({ whatsapp, phone, aiEnabled }: { whatsapp?: string; phone?: string; aiEnabled:boolean }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle=useRef<HTMLButtonElement>(null);
  const links=useRef<HTMLElement>(null);
  useEffect(()=>{
    const onScroll=()=>setScrolled(window.scrollY>24);
    onScroll();
    window.addEventListener("scroll",onScroll,{passive:true});
    return ()=>window.removeEventListener("scroll",onScroll);
  },[]);
  useEffect(()=>{
    if(!menu) return;
    const handle=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){setMenu(false);toggle.current?.focus();}
    };
    document.addEventListener("keydown",handle);
    let cancelled=false;
    let cleanup:(()=>void)|undefined;
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
      void import("gsap").then(({gsap})=>{
        if(cancelled||!links.current)return;
        const context=gsap.context(()=>{
          gsap.fromTo("a",{opacity:0,y:9},{opacity:1,y:0,stagger:.035,duration:.24,clearProps:"opacity,transform"});
        },links.current);
        cleanup=()=>context.revert();
      }).catch(()=>{});
    }
    return ()=>{cancelled=true;cleanup?.();document.removeEventListener("keydown",handle);};
  },[menu]);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className={"header"+(scrolled?" scrolled":"")+(path==="/"?" over-hero":" over-page")}><div className="nav-inner">
      <Link className="wordmark" href="/" onClick={() => setMenu(false)}><span className="mark"><img src="/monogram.webp" alt="" /></span><span>DEV SATYA<small>EVENTS AND MANPOWER</small></span></Link>
      <nav ref={links} id="site-nav" aria-label="Main navigation" className={menu ? "nav-links open" : "nav-links"}>{nav.map(([title, href]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setMenu(false)}>{title}</Link>)}</nav>
      <Link className="button nav-cta" href="/hire" onClick={() => setMenu(false)}>Hire Event Staff <ArrowUpRight size={16}/></Link>
      <button ref={toggle} className="menu-toggle" aria-label={menu ? "Close menu" : "Open menu"} aria-controls="site-nav" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
    </div></header>
    <AssistantChat whatsapp={whatsapp} phone={phone} aiEnabled={aiEnabled}/>
  </>;
}
export function Footer({ email, phone, instagram }: { email?: string; phone?: string; instagram?: string }) {
  return <footer className="footer"><div className="wrap footer-grid">
    <div><img className="full-logo" src="/logo.jpeg" alt="Dev Satya Events and Manpower"/><p>Event staffing across Gujarat.</p></div>
    <div><h3>Explore</h3>{nav.slice(1).map(([title, href]) => <Link key={href} href={href}>{title}</Link>)}</div>
    <div><h3>Work with us</h3><Link href="/hire">Hire Event Staff</Link><Link href="/opportunities">Work Opportunities</Link><Link href="/locations">Service Locations</Link></div>
    <div><h3>Contact</h3><p><MapPin size={16}/> Vadodara, Gujarat</p>{email && <a href={"mailto:"+email}>{email}</a>}{phone && <a href={"tel:"+phone}>{phone}</a>}{instagram && <a href={instagram}>Instagram</a>}</div>
  </div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} Dev Satya Events and Manpower</span><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms &amp; Conditions</Link></div></footer>;
}
