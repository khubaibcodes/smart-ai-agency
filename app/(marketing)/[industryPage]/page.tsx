import { notFound } from "next/navigation";
import ShareDemo from "@/components/sections/ShareDemo";
import Link from "next/link";
import { ArrowDownRight, Calculator, PhoneIncoming, Check } from "lucide-react";
import { createPageMetadata, summarize } from "@/lib/seo";
import { TRADE_SEARCH } from "@/lib/constants/tradeFaqs";
import FaqSection from "@/components/sections/FaqSection";
import { BreadcrumbSchema, ServiceSchema } from "@/components/ui/json-ld";
import pages from "@/lib/industries.json";
import TrySara from "@/components/sections/TrySara";
import { CallPlayer, MissedCalls } from "@/components/sections/IndustryTools";
import "@/components/sections/industry.css";

type Props = {params: Promise<{industryPage:string}>};
export const dynamicParams = false;
export function generateStaticParams(){
  return pages.map(p=>({industryPage:"ai-receptionist-for-"+p.slug}));
}
async function findPage(params:Props["params"]){
  const {industryPage}=await params;
  return pages.find(p=>"ai-receptionist-for-"+p.slug===industryPage) ?? notFound();
}
export async function generateMetadata({params}:Props){
  const p=await findPage(params);
  return createPageMetadata({title:"AI Receptionist for "+(p.slug==="hvac"?"HVAC":p.slug[0].toUpperCase()+p.slug.slice(1)),description:summarize("AI receptionist for "+TRADE_SEARCH[p.slug].name+". "+p.description),path:"/ai-receptionist-for-"+p.slug});
}
export default async function Industry({params}:Props){
 const p=await findPage(params);
 const {name,faqs}=TRADE_SEARCH[p.slug],path="/ai-receptionist-for-"+p.slug;
 return <article className="industry-page" style={{"--tone":p.color} as React.CSSProperties}>
 <BreadcrumbSchema trail={[{name:"AI receptionist",path:"/services/ai-receptionist"},{name:p.label,path}]}/>
 <ServiceSchema id="service" name={"AI receptionist for "+name} description={p.description} path={path}/>
 <section className="industry-hero"><div className="container-site industry-grid">
 <div>
 <h1><b className="industry-kicker"><PhoneIncoming size={17}/>AI receptionist for {name}</b>{" "}{p.title} <span>{p.em}</span></h1>
 <p className="industry-lede">{p.description}</p>
 <div className="industry-links"><a className="industry-cta" href="#try-sara">Try my business name <ArrowDownRight size={18}/></a><a href="#missed-calls"><Calculator size={18}/> Calculate missed revenue</a></div>
 </div>
 <CallPlayer key={p.slug} page={p}/>
 </div></section>
 <section className="industry-result container-site" aria-label="Example call notes">
 <div><small>Example callback note</small><h2>What your team gets</h2></div>
 <p>{p.summary}</p><div>{[p.detail,p.when].map(t=><span key={t}><Check size={16}/>{t}</span>)}</div>
 </section>
 <MissedCalls industry={p.slug} key={p.slug} initial={p.value}/>
 <TrySara key={"try-"+p.slug} landing={p.slug}/>
 <FaqSection items={faqs} title={"Questions from "+name} subtitle="Short answers before you call."/>
 <div className="container-site pt-9"><p className="flex flex-wrap gap-x-7 gap-y-3"><Link className="font-bold text-blue-800" href={"/resources/"+p.slug+"-callback-guide"}>Read the {p.label.toLowerCase()} callback guide →</Link><Link className="font-bold text-blue-800" href="/ai-receptionist-cost">See what an AI receptionist costs →</Link></p><ShareDemo industry={p.slug}/></div>
 <nav className="container-site industry-more" aria-label="More industries"><h2>Explore other industries</h2>
 {pages.filter(v=>v.slug!==p.slug).map(v=><Link href={"/ai-receptionist-for-"+v.slug} key={v.slug}>{v.label}</Link>)}
 </nav></article>
}
