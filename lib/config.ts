import {cache} from "react";
import {published} from "./db";

export const config = {
  name: "Dev Satya Events and Manpower",
  location: "Vadodara, Gujarat, India",
  url: process.env.SITE_URL,
  phone: process.env.BUSINESS_PHONE,
  whatsapp: process.env.BUSINESS_WHATSAPP,
  email: process.env.BUSINESS_EMAIL,
  instagram: process.env.BUSINESS_INSTAGRAM || "https://www.instagram.com/devsatya_events/",
  maps: process.env.BUSINESS_MAPS,
  hours: process.env.BUSINESS_HOURS,
};
export const business = cache(async () => {
  const [entry] = await published("settings").catch(()=>[]);
  const data=entry?.data;
  if(!data) return config;
  const safeLink=(v:unknown)=>typeof v==="string" && /^https:\/\//i.test(v) ? v : undefined;
  const value=(v:unknown)=>typeof v==="string" && v.trim() ? v.trim() : undefined;
  return {...config,phone:value(data.phone)||config.phone,whatsapp:value(data.whatsapp)||config.whatsapp,email:value(data.email)||config.email,instagram:safeLink(data.instagram)||config.instagram,maps:safeLink(data.maps)||config.maps,hours:value(data.hours)||config.hours};
});
export function chat(number?: string, message = "Hello Dev Satya, I am looking for event staff for an upcoming event. Please share more details.") {
  return number && /^\+?[1-9]\d{7,14}$/.test(number) ? "https://wa.me/" + number.replace("+","") + "?text=" + encodeURIComponent(message) : undefined;
}
