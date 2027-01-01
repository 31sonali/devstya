import invite from "../lib/whatsapp-group.json";
import {ArrowUpRight} from "lucide-react";
export function WhatsAppGroup(){
  return <section id="whatsapp-group" className="whatsapp-group" aria-labelledby="group-title">
    <div className="qr-frame"><img src="/whatsapp-group.jpeg" alt="QR code for the Devsatya Events and Manpower WhatsApp group" width={720} height={1280} loading="lazy"/></div>
    <div><p className="eyebrow">WHATSAPP GROUP</p><h2 id="group-title">Join Dev Satya on WhatsApp</h2><p>Scan this code with WhatsApp, or open the group invitation on your phone.</p><a className="button" href={invite.invite} target="_blank" rel="noopener noreferrer">Open group invite <ArrowUpRight size={17}/></a></div>
  </section>;
}

