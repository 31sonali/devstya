export const actions = {
  hire:["Hire Event Staff","/hire"],join:["Join Our Team","/join"],services:["Explore Services","/services"],
  locations:["Service Locations","/locations"],contact:["Contact Dev Satya","/contact"],
  whatsapp:["WhatsApp group QR","/contact#whatsapp-group"],gallery:["Events & Gallery","/gallery"],
  opportunities:["Work Opportunities","/opportunities"],
} as const;
export type Action=keyof typeof actions;
export function guide(question:string):{text:string;action?:Action}{
  const q=question.toLowerCase();
  if(/whats\s?app|scanner|qr/.test(q))return {text:"Scan the QR or open the Dev Satya WhatsApp group invite from the Contact page.",action:"whatsapp"};
  if(/photo|gallery|instagram/.test(q))return {text:"Browse event imagery and find our official Instagram profile in Events & Gallery.",action:"gallery"};
  if(/vacanc|opportunit|openings/.test(q))return {text:"Check published event roles on the Work Opportunities page.",action:"opportunities"};
  if(/job|apply|recruit|register|join|work/.test(q))return {text:"If you’re 18 or older, register your city, availability and roles of interest using Join Our Team.",action:"join"};
  if(/cost|price|quote|budget/.test(q))return {text:"The team confirms pricing after reviewing your venue, schedule and staffing needs. Share your event details to request a quote.",action:"hire"};
  if(/cities|where|location|coverage|gujarat/.test(q))return {text:"Dev Satya is based in Vadodara and takes staffing enquiries across Gujarat.",action:"locations"};
  if(/services|roles|offer/.test(q))return {text:"We help with weddings, corporate events, guest management, exhibitions and event-day coordination. Explore the services page to compare roles.",action:"services"};
  if(/hire|book|staff|wedding|event/.test(q))return {text:"Share your event date, city, venue and staffing requirements. Dev Satya will review the enquiry and confirm availability.",action:"hire"};
  if(/contact|phone|email|call/.test(q))return {text:"Use the Contact page to reach Dev Satya.",action:"contact"};
  return {text:"I can help with hiring staff, event work, services and the WhatsApp group. What would you like to know?"};
}
