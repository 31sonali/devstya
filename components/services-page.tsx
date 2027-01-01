import Link from "next/link";
import {ArrowUpRight,ClipboardList,MapPin,UsersRound} from "lucide-react";
import {ServiceIndex} from "./sections";

export function ServicesPage({items}:{items:string[][]}){
  return <div className="services-page">
    <section className="services-brief"><div><p className="eyebrow">PLAN YOUR STAFFING</p><h2>Build a crew around <em>your event.</em></h2></div><div><p>Choose the roles you need, then tell us your location, timings and crew size. Dev Satya reviews the details and confirms what staffing can be arranged.</p><Link className="button" href="/hire">Start a staffing enquiry <ArrowUpRight size={17}/></Link></div></section>
    <section aria-labelledby="service-catalogue"><h2 id="service-catalogue">Explore staffing roles</h2><ServiceIndex items={items}/></section>
    <section className="services-prep" aria-labelledby="service-prep"><h2 id="service-prep">What to include in your enquiry</h2><ul>
      <li><MapPin size={20}/><div><strong>Venue and dates</strong><p>Share the city, venue and reporting time.</p></div></li>
      <li><UsersRound size={20}/><div><strong>Roles and crew size</strong><p>Tell us what the team should handle and how many people you need.</p></div></li>
      <li><ClipboardList size={20}/><div><strong>Shift requirements</strong><p>Include the estimated duration, dress code and any experience requirements.</p></div></li>
    </ul><Link className="text-link" href="/contact#whatsapp-group">See the WhatsApp group invite <ArrowUpRight size={16}/></Link></section>
  </div>;
}
