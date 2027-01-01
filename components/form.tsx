"use client";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { forms, citySuggestions, stepSchema, submissionSchema } from "../lib/forms";

export function SubmissionForm({kind, defaults, whatsapp, serviceOptions=[]}:{kind:string;defaults:Record<string,string>;whatsapp?:string;serviceOptions?:string[]}) {
  const steps = forms[kind];
  const heading=useRef<HTMLHeadingElement>(null);
  const focusStep=useRef(false);
  const focusField=useRef<string|null>(null);
  const [step,setStep] = useState(0);
  const [reference,setReference] = useState("");
  const [failure,setFailure] = useState("");
  const [busy,setBusy] = useState(false);
  const {register,getValues,setError,clearErrors,formState:{errors}} = useForm<Record<string,string>>({defaultValues:{...defaults, consent:"", website:""}});
  const review = step === steps.length;
  const values = review ? getValues() : {};
  useEffect(()=>{
    if(focusField.current){document.getElementById(focusField.current)?.focus();focusField.current=null;}
    else if(focusStep.current){heading.current?.focus();focusStep.current=false;}
  });
  const go=(index:number)=>{focusStep.current=true;setStep(index);};
  const report = (issues:{path:PropertyKey[];message:string}[]) => {
    for(const issue of issues) setError(String(issue.path[0]),{message:issue.message});
    const target = steps.findIndex(s=>s.fields.some(f=>issues.some(issue=>issue.path[0]===f.name)));
    if(target>=0) {focusField.current=String(issues[0].path[0]);setStep(target);}
    else if(issues[0]?.path[0]==="consent") focusField.current="consent";
    setFailure("Check the highlighted fields and try again.");
  };
  async function proceed(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearErrors();
    setFailure("");
    const data = getValues();
    if(!review) {
      const parsed = stepSchema(steps[step].fields).safeParse(data);
      if(!parsed.success) return report(parsed.error.issues);
      go(step+1);
      return;
    }
    const parsed = submissionSchema(kind).safeParse(data);
    if(!parsed.success) return report(parsed.error.issues);
    setBusy(true);
    try {
      const res = await fetch("/api/submit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,data:parsed.data})});
      const body = await res.json();
      if(!res.ok) { setFailure(body.error || "Submission failed. Please try again."); return; }
      setReference(body.reference);
    } catch { setFailure("The request could not be completed. Please try again."); }
    finally {setBusy(false);}
  }
  if(reference) return <div className="form-panel success" role="status"><CheckCircle2/><h2>{kind==="join" ? "Thank you for registering." : "We received your request."}</h2><p>{kind==="join" ? "Our team will contact you regarding suitable event opportunities." : "Our team will review your details and get in touch."}</p><p>Reference <strong>{reference}</strong></p>{whatsapp && <a className="button" href={whatsapp+encodeURIComponent(" Reference: "+reference)}>Continue on WhatsApp</a>} <Link className="text-link" href="/">Back to home</Link></div>;
  return <form className="form-panel" onSubmit={proceed} noValidate>
    <ol className="form-progress">{[...steps.map(s=>s.title),"Review & submit"].map((title,i)=><li key={title} aria-current={step===i ? "step" : undefined}><button type="button" disabled={i>=step || busy} onClick={()=>{setFailure("");go(i);}}>{i+1}. {title}</button></li>)}</ol>
    <h2 ref={heading} tabIndex={-1}>{review?"Review your details":steps[step].title}</h2>
    {!review ? <div className="fields" key={step}>{steps[step].fields.map(f=>{const accessibility={ "aria-invalid":!!errors[f.name], "aria-describedby":errors[f.name]?f.name+"-error":undefined, "aria-required":!!f.required };return <div key={f.name} className={f.type==="textarea"?"wide":""}>
      <label htmlFor={f.name}>{f.label}{f.required && " *"}</label>
      {f.options ? <select id={f.name} {...accessibility} {...register(f.name)}><option value="">Select an option</option>{(f.name==="service"&&serviceOptions.length?[...new Set([...serviceOptions,"Other"])]:f.options).map(o=><option key={o}>{o}</option>)}</select> : f.type==="textarea" ? <textarea id={f.name} {...accessibility} rows={4} {...register(f.name)}/> : f.type==="checkbox" ? <input id={f.name} {...accessibility} type="checkbox" value="yes" {...register(f.name,{setValueAs:value=>value})}/> : <input id={f.name} {...accessibility} type={f.type || "text"} min={f.type==="number"?0:undefined} list={f.name==="city"?"cities":undefined} {...register(f.name)}/>}
      {errors[f.name]?.message && <p className="field-error" id={f.name+"-error"}>{errors[f.name]?.message}</p>}
    </div>;})}<datalist id="cities">{citySuggestions.map(city=><option key={city} value={city}/>)}</datalist></div> : <>
      <dl className="review">{steps.flatMap(s=>s.fields).filter(f=>values[f.name]).map(f=><div key={f.name}><dt>{f.label}</dt><dd>{values[f.name]}</dd></div>)}</dl>
      <label className="consent"><input id="consent" type="checkbox" value="yes" aria-required="true" aria-invalid={!!errors.consent} aria-describedby={errors.consent?"consent-error":undefined} {...register("consent")}/> I agree to be contacted about this request and have read the <Link href="/privacy">Privacy Policy</Link>.</label>
      {errors.consent && <p className="field-error" id="consent-error">Please confirm your consent.</p>}
    </>}
    <div className="honeypot" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" {...register("website")}/></label></div>
    {failure && <p className="field-error" role="alert">{failure}</p>}
    <div className="actions">{step>0 && <button className="button outline" disabled={busy} type="button" onClick={()=>{setFailure("");go(step-1);}}>Back</button>}<button className="button" disabled={busy} type="submit">{busy?"Sending…":review?"Submit":"Continue"} <ArrowRight size={17}/></button></div>
  </form>;
}
