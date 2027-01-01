import {faq,services} from "../lib/content";
import {ServicesIndex} from "./services-index";

export function ServiceIndex({limit,items=services}:{limit?:number;items?:string[][]}) {
  return <ServicesIndex items={items.slice(0,limit)}/>;
}
export function Faq() {
  return <section className="section wrap faq" aria-labelledby="faq-title">
    <div><p className="eyebrow">COMMON QUESTIONS</p><h2 id="faq-title">Before <em>event day.</em></h2></div>
    <div>{faq.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div>
  </section>;
}
