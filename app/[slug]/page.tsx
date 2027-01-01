import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, ArrowUpRight } from "lucide-react";
import { routes,cities,events,services } from "../../lib/content";
import { business,config,chat } from "../../lib/config";
import { published } from "../../lib/db";
import { SubmissionForm } from "../../components/form";
import { Gallery,Process } from "../../components/experience";
import { galleryMedia } from "../../lib/gallery";
import { AboutExperience, ServicesExperience, CampaignsExhibition } from "../../components/page-experiences";
import { WhatsAppGroup } from "../../components/whatsapp-group";
import { StaffingConfigurator } from "../../components/staffing-configurator";
import { instagramProfile } from "../../lib/instagram";
import { Coverage } from "../../components/coverage";

type Props = {params:Promise<{slug:string}>;searchParams:Promise<Record<string,string | string[] | undefined>>};
type Slug = keyof typeof routes;
export const dynamic="force-dynamic";
export async function generateMetadata({params}:Props) {
  const {slug}=await params;
  if(!Object.hasOwn(routes,slug)) return {};
  const [title,description]=routes[slug as Slug];
  return {title,description,alternates:config.url?{canonical:new URL("/"+slug,config.url).href}:undefined};
}
const text = (v:unknown) => typeof v==="string" ? v : "";
export default async function PublicPage({params,searchParams}:Props) {
  const {slug}=await params;
  if(!Object.hasOwn(routes,slug)) notFound();
  const [title,description]=routes[slug as Slug];
  const query=await searchParams;
  const details=await business();
  const selected = (name:string)=>text(query[name]);
  let body:React.ReactNode;
  switch(slug){
    case "hire": case "join": {
      const defaults:Record<string,string>={};
      if(slug==="hire"){
        defaults.city=selected("city").slice(0,200);
        if(events.includes(selected("event"))) defaults.event=selected("event");
        if(services.some(item=>item[0]===selected("service")) || (await published("services").catch(()=>[])).some(item=>item.data.title===selected("service"))) defaults.service=selected("service");
      } else if(selected("opportunity")) {
        const listing=(await published("opportunities").catch(()=>[])).find(row=>row.id===selected("opportunity"));
        if(listing) {defaults.opportunity=listing.id;defaults.roles=text(listing.data.role);}
      }
      const serviceOptions=slug==="hire" ? (await published("services").catch(()=>[])).map(item=>text(item.data.title)).filter(Boolean) : [];
      if(slug==="hire"){
        const parsedStaff=Number.parseInt(selected("staff"),10);
        body=<StaffingConfigurator defaultCity={selected("city")||"Vadodara"} defaultEvent={selected("event")||"Weddings"} defaultDate={/^\d{4}-\d{2}-\d{2}$/.test(selected("date"))?selected("date"):""} defaultStaff={Number.isFinite(parsedStaff)&&parsedStaff>0&&parsedStaff<=200?parsedStaff:0} defaultNotes={selected("notes").slice(0,400)}/>;
      } else {
        body=<><p className="form-note">Event-based work for adults aged 18 or older. <Link className="text-link" href="/opportunities">View current opportunities <ArrowUpRight size={15}/></Link></p><SubmissionForm kind={slug} defaults={defaults} serviceOptions={serviceOptions} whatsapp={chat(details.whatsapp,"Hello Dev Satya, I am interested in joining your event manpower team. Please guide me through the registration process.")}/></>;
      }
      break;
    }
    case "about":
      body=<><AboutExperience/><Process/></>;
      break;
    case "services": {
      const rows=await published("services").catch(()=>[]);
      const items=rows.map(({data})=>[text(data.title),text(data.description),["wedding","corporate","team","festival"].includes(data.photo)?data.photo:"team"]);
      body=<ServicesExperience items={items.length?items:services}/>;
      break;
    }
    case "gallery": {
      body=<><div className="instagram-source"><div><p className="eyebrow">VERIFIED CAMPAIGNS &amp; FEED</p><h2>@devsatya_events</h2></div><a className="text-link" href={instagramProfile} target="_blank" rel="noopener noreferrer">View on Instagram <ArrowUpRight size={17}/></a></div><CampaignsExhibition/><div className="ds-gallery-divider"><h3>Event Categories &amp; Media</h3></div><Gallery media={await galleryMedia()}/></>;
      break;
    }
    case "locations":
      body=<div className="location-spread"><Coverage/><div><h2>Choose an event city</h2><p>Staff availability is confirmed after we review your event details.</p><div className="city-grid">{cities.map(city=><Link href={"/hire?city="+encodeURIComponent(city)} key={city}><MapPin size={17}/>{city}</Link>)}</div></div></div>;
      break;
    case "opportunities": {
      const [rows, unavailable]=await published("opportunities").then(rows=>[rows,false] as const).catch(()=>[[],true] as const);
      const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
      const open=rows.filter(({data})=>text(data.date)>=today);
      const results=open.filter(({data})=>["city","category","role","availability"].every(key=>!selected(key)||text(data[key]).toLowerCase().includes(selected(key).toLowerCase())) && (!selected("date")||data.date===selected("date")));
      body=<><form className="filters" action="/opportunities">{["city","date","category","role","availability"].map(key=><label key={key} style={{textTransform:"capitalize"}}>{key}<input name={key} type={key==="date"?"date":"text"} defaultValue={selected(key)}/></label>)}<button className="button">Filter opportunities</button><Link href="/opportunities" className="text-link">Clear filters</Link></form>{results.length?results.map(({id,data})=><article className="record" key={id}><h2>{text(data.title)}</h2><p>{text(data.city)} · {text(data.date)} · {text(data.category)}</p><p>{[data.time,data.duration,data.role,data.positions,data.eligibility,data.compensation].filter(Boolean).join(" · ")}</p><Link className="button" href={"/join?opportunity="+id}>Apply Now <ArrowUpRight size={16}/></Link></article>):<div className="empty-state"><h3>{unavailable?"Listings are temporarily unavailable.":open.length?"No opportunities match your filters.":"No current opportunities are listed."}</h3><p>Register your interests and availability for future opportunities.</p><Link className="button" href="/join">Join Our Team</Link></div>}</>;
      break;
    }
    case "contact":
      body=<><div className="contact-spread"><div className="contact-details"><h2>Dev Satya Events &amp; Manpower</h2><p><MapPin size={17}/> {config.location}</p><p><a href="tel:+917043226625">Meet Thakkar · 70432 26625</a></p><p><a href="tel:+919409360286">Het Thakkar · 94093 60286</a></p><p><a href="tel:+919408082933">Vivek Patel · 94080 82933</a></p>{details.email&&<p><a href={"mailto:"+details.email}>{details.email}</a></p>}{details.hours&&<p>{details.hours}</p>}<div className="actions">{chat(details.whatsapp)&&<a className="button" href={chat(details.whatsapp)}>WhatsApp</a>}{details.instagram&&<a className="text-link" href={details.instagram}>Instagram</a>}{details.maps&&<a className="text-link" href={details.maps}>Google Maps</a>}</div><div className="actions"><Link className="text-link" href="/hire">For event planners <ArrowUpRight size={15}/></Link><Link className="text-link" href="/join">For job seekers <ArrowUpRight size={15}/></Link></div></div><SubmissionForm kind="contact" defaults={{}}/></div><WhatsAppGroup/></>;
      break;
    case "privacy":
      body=<div className="prose"><h2>Information you provide</h2><p>We collect the details you submit through our enquiry, registration and contact forms. We use these details to respond to enquiries, assess applications and coordinate events.</p><h2>Access and storage</h2><p>Submitted information is stored privately and is accessible to authorized administrators. We use limited request information to reduce spam and protect the forms.</p><h2>Website assistant</h2><p>When AI chat is enabled, the website sends your question and recent chat messages to OpenAI to generate a reply. Use the dedicated form for personal or event details.</p><h2>Questions about your details</h2><p>Use the <Link className="text-link" href="/contact">Contact page</Link> to ask about your information, request a correction or ask for deletion.</p></div>;
      break;
    default:
      body=<div className="prose"><h2>Staffing enquiries</h2><p>An enquiry starts a discussion. Event staffing, rates, schedules and fees are agreed directly with Dev Satya after we review your requirements.</p><h2>Event work</h2><p>Registration is open to adults aged 18 and above. Dev Satya confirms assignments and any applicable compensation directly with selected workers.</p><h2>Information you submit</h2><p>Please provide accurate details and use the <Link href="/contact" className="text-link">Contact page</Link> to report changes or ask questions.</p></div>;
  }
  return <><section className="page-hero"><div className="wrap page-title"><h1>{title}</h1><p>{description}</p></div></section><div className="page-band"><div className={"wrap page-content page-"+slug}>{body}</div></div></>;
}
