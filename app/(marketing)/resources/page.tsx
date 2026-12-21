import Link from "next/link";
import {ArrowUpRight, AudioLines} from "lucide-react";
import {library} from "@/lib/guides";
import pages from "@/lib/industries.json";
import {createPageMetadata} from "@/lib/seo";
export const revalidate=300;
export const metadata=createPageMetadata({title:"Call handling guides for small businesses",description:"Use practical callback scripts and sample conversations for trades, clinics, salons and service teams.",path:"/resources"});
export default async function Resources(){
 const {guides}=await library();
 return <div className="bg-linear-to-b from-blue-50 to-white pt-36 pb-24">
 <div className="container-site">
 <p className="mono-label">Sara · Field guides</p>
 <h1 className="mt-5 max-w-3xl text-4xl font-bold md:text-6xl">What to ask when a customer calls</h1>
 <p className="mt-5 mb-10 max-w-2xl text-lg leading-relaxed text-slate-600">Pick your industry for a callback checklist, a sample conversation and a calculator for missed enquiries. Built for teams in Australia, New Zealand and other English-speaking markets.</p>
 <div className="grid gap-6 md:grid-cols-2">{guides.map(g=>{
 const p=pages.find(v=>v.slug===g.industry)!;
 return <article key={g.slug} className="rounded-3xl border border-blue-100 bg-white p-7 shadow-[0_5px_0_#dce8fb,0_18px_40px_-22px_#18357544]">
 <p style={{color:p.color}} className="text-sm font-bold">{p.label} · {g.market}</p>
 <h2 className="my-4 text-2xl font-bold"><Link href={"/resources/"+g.slug} className="hover:underline">{g.title} <ArrowUpRight className="inline" size={20}/></Link></h2>
 <p className="line-clamp-3 leading-relaxed text-slate-600">{g.article.split("\n")[0]}</p>
 <Link href={"/ai-receptionist-for-"+p.slug+"?utm_source=guide"} className="mt-5 inline-flex items-center gap-2 font-semibold text-blue-700"><AudioLines size={18}/>Hear a sample call</Link>
 </article>})}</div></div></div>
}
