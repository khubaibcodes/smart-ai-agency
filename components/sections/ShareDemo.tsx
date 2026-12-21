"use client";
import {useEffect,useState} from "react";
import {Copy,Share2} from "lucide-react";
import {measure} from "@/lib/growth";

export default function ShareDemo({industry,guide=false}:{industry:string;guide?:boolean}){
 const [feedback,setFeedback]=useState("");
 useEffect(()=>{measure(industry,guide?"guide":"view")},[industry,guide]);
 async function share(copy:boolean){
  const url=location.origin+"/ai-receptionist-for-"+industry+"?utm_source=referral";
  try{
   if(!copy&&navigator.share){
    await navigator.share({title:"Hear Sara answer a sample call",url});
    setFeedback("Share complete.");
   }else{
    await navigator.clipboard.writeText(url);
    setFeedback("Demo link copied.");
   }
   measure(industry,"share")
  }catch(e){if((e as Error)?.name!=="AbortError")setFeedback(url)}
 }
 return <div className="flex flex-wrap items-center gap-3 py-5 text-sm font-semibold text-blue-800">
  <button type="button" className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-blue-200 bg-white px-4 hover:bg-blue-50" onClick={()=>share(false)}><Share2 size={16}/>Share this demo</button>
  <button type="button" className="inline-flex min-h-11 cursor-pointer items-center gap-2 px-2" onClick={()=>share(true)}><Copy size={16}/>Copy link</button>
  <span className="break-all" role="status">{feedback}</span>
 </div>
}
