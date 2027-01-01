import {z} from "zod";
import {cities,events,services} from "./content";

type Field = {name:string; label:string; type?:string; required?:boolean; options?:string[]};
const contactFields: Field[] = [
  {name:"name",label:"Full name",required:true},
  {name:"mobile",label:"Mobile number",type:"tel",required:true},
  {name:"whatsapp",label:"WhatsApp number",type:"tel"},
  {name:"email",label:"Email address",type:"email"}
];
export const forms: Record<string,{title:string;fields:Field[]}[]> = {
  hire: [
    {title:"Contact details",fields:[...contactFields,{name:"company",label:"Company or planner name"}]},
    {title:"Event details",fields:[
      {name:"eventName",label:"Event name",required:true},{name:"event",label:"Event type",options:[...events,"Other"],required:true},
      {name:"city",label:"Event city",required:true},{name:"venue",label:"Venue",required:true},
      {name:"start",label:"Start date",type:"date",required:true},{name:"end",label:"End date",type:"date",required:true},
      {name:"time",label:"Reporting time",type:"time",required:true},{name:"duration",label:"Estimated shift duration",required:true}
    ]},
    {title:"Staff requirements",fields:[
      {name:"male",label:"Male staff",type:"number"},{name:"female",label:"Female staff",type:"number"},{name:"any",label:"No gender preference",type:"number"},
      {name:"service",label:"Type of support",options:[...services.map(item=>item[0]),"Other"],required:true},
      {name:"uniform",label:"Uniform or dress code"},{name:"skills",label:"Experience or skills"},
      {name:"travel",label:"Food and transport arrangements"},{name:"budget",label:"Estimated budget"},
      {name:"details",label:"Additional requirements",type:"textarea"}
    ]}
  ],
  join: [
    {title:"Your details",fields:[...contactFields,{name:"adult",label:"I am 18 or older",type:"checkbox",required:true},{name:"gender",label:"Gender",options:["Female","Male","Other","Prefer not to say"]},{name:"city",label:"Current city",required:true}]},
    {title:"Your work preferences",fields:[{name:"locations",label:"Preferred work locations",required:true},{name:"languages",label:"Languages spoken",required:true},{name:"experience",label:"Previous event experience"},{name:"roles",label:"Preferred event roles",required:true},{name:"availability",label:"Availability",required:true},{name:"intro",label:"Short introduction",type:"textarea"}]}
  ],
  contact: [{title:"Your message",fields:[...contactFields,{name:"audience",label:"I am contacting you about",options:["Hiring event staff","Working at events","Something else"],required:true},{name:"message",label:"Message",type:"textarea",required:true}]}]
};
export const citySuggestions = cities;
function rule(field:Field) {
  if(field.type === "checkbox") return z.literal("yes",{error:"Please confirm this field."});
  let value = z.string().trim().max(field.type === "textarea" ? 3000 : 200);
  if(field.required) value = value.min(1,"This field is required.");
  return value.refine(input => {
    if(!input) return !field.required;
    if(field.options && field.name !== "service") return field.options.includes(input);
    if(field.type === "email") return z.email().safeParse(input).success;
    if(field.type === "tel") return /^\+?[0-9][0-9 ()-]{7,17}$/.test(input);
    if(field.type === "number") return /^\d{1,4}$/.test(input);
    if(field.type === "date") return /^\d{4}-\d{2}-\d{2}$/.test(input) && !Number.isNaN(Date.parse(input)) && new Date(input).toISOString().slice(0,10) === input;
    if(field.type === "time") return /^([01]\d|2[0-3]):[0-5]\d$/.test(input);
    return true;
  },"Enter a valid " + field.label.toLowerCase() + ".");
}
export function stepSchema(fields:Field[]) {
  return z.object(Object.fromEntries(fields.map(f=>[f.name,f.required ? rule(f) : rule(f).optional()])));
}
export function submissionSchema(kind:string) {
  return stepSchema(forms[kind].flatMap(s=>s.fields)).extend({
    consent:z.literal("yes"), opportunity:z.uuid().optional().or(z.literal("")),
    website:z.literal("").optional()
  }).superRefine((data,ctx)=>{
    if(kind !== "hire") return;
    if(data.end && data.start && data.end < data.start) ctx.addIssue({code:"custom",path:["end"],message:"End date must be on or after the start date."});
    if(![data.male,data.female,data.any].some(n=>Number(n)>0)) ctx.addIssue({code:"custom",path:["any"],message:"Request at least one staff member."});
  });
}
