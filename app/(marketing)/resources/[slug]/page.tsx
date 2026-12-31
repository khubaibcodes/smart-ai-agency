import {notFound} from "next/navigation";
import Link from "next/link";
import {library,originals} from "@/lib/guides";
import pages from "@/lib/industries.json";
import ShareDemo from "@/components/sections/ShareDemo";
import {createPageMetadata,summarize} from "@/lib/seo";
import {ArticleSchema,BreadcrumbSchema} from "@/components/ui/json-ld";
export const revalidate=300;
export function generateStaticParams(){return originals.map(({slug})=>({slug}))}
type Props={params:Promise<{slug:string}>};
async function find({params}:Props){
 const {slug}=await params;
 return (await library()).guides.find(g=>g.slug===slug)??notFound()
}
export async function generateMetadata(props:Props){
 const g=await find(props);
 return createPageMetadata({title:g.title,description:summarize(g.article),path:"/resources/"+g.slug});
}
export default async function Guide(props:Props){
 const g=await find(props),p=pages.find(v=>v.slug===g.industry)!;
 const demo="/ai-receptionist-for-"+p.slug+"?utm_source=guide";
 const path="/resources/"+g.slug;
 return <article className="mx-auto max-w-3xl px-6 pt-32 pb-20">
 <BreadcrumbSchema trail={[{name:"Guides",path:"/resources"},{name:g.title,path}]}/>
 <ArticleSchema title={g.title} description={summarize(g.article)} path={path} published={g.published?new Date(g.published*1000).toISOString():undefined}/>
 <Link href="/resources" className="font-semibold text-blue-700">← All guides</Link>
 <p className="mono-label mt-9">{p.label} · {g.market}</p>
 <h1 className="mt-4 mb-7 text-4xl font-bold md:text-5xl">{g.title}</h1>
 {g.article.split(/\n+/).filter(Boolean).map((text,i)=><p key={i} className="mb-6 text-lg leading-8 text-slate-700">{text}</p>)}
 <aside className="my-8 rounded-3xl bg-blue-50 p-7">
 <h2 className="mb-5 text-2xl font-bold">Try this conversation</h2>
 <p><b>Sara</b> · {p.question}</p><p className="mt-3"><b>Caller</b> · {p.answer}</p>
 <p className="my-5"><b>Example handover</b> · {p.summary}</p>
 <div className="flex flex-wrap items-center gap-4"><Link className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white" href={demo}>Hear the full call</Link>
 <Link className="font-semibold text-blue-800" href={demo+"#missed-calls"}>Estimate missed revenue →</Link></div></aside>
 <ShareDemo industry={p.slug} guide/>
 </article>
}
