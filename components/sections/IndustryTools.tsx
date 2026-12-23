"use client";
import {useRef,useState} from "react";
import {measure} from "@/lib/growth";
import Image from "next/image";
import {Play,Pause,ArrowRight,AudioLines} from "lucide-react";
import type pages from "@/lib/industries.json";

export function CallPlayer({page:p}:{page:(typeof pages)[number]}){
 const played=useRef(false);
 const player=useRef<HTMLAudioElement>(null);
 const [playing,setPlaying]=useState(false);
 const [progress,setProgress]=useState(0);
 const [failed,setFailed]=useState(false);
 const transcript=useRef<HTMLDetailsElement>(null);
 const lines=["Hi, this is Sara. How can I help you today?","Hi, I’m calling about "+p.request+".",p.question,p.answer,"Thank you. What’s the best number for the team to call you back on?"];
 function toggle(){
  const el=player.current;
  if(!el)return;
  if(!el.paused){el.pause();return}
  window.speechSynthesis?.cancel();
  el.play().catch(()=>{setFailed(true);if(transcript.current)transcript.current.open=true})
 }
 return <div className="industry-demo" id="sample-call">
 <div className="industry-float"><Image src="/sara/orb.webp" width={340} height={340} alt="" priority unoptimized/>
 <span><AudioLines size={18}/> Sara · {p.label}</span>
 </div>
 <div className="industry-player">
 <audio ref={player} src={"/sara/"+p.slug+".mp3"} preload="none" onPlay={()=>{if(!played.current){played.current=true;measure(p.slug,"play")}setPlaying(true);setFailed(false)}} onPause={()=>setPlaying(false)} onEnded={()=>setProgress(0)} onTimeUpdate={e=>setProgress(e.currentTarget.currentTime/e.currentTarget.duration||0)}/>
 <button onClick={toggle}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}<span>{playing?"Pause call":progress>0?"Resume call":"Hear a sample call"}</span>
 <span className="industry-wave" aria-hidden>{Array.from({length:28},(_,i)=><i key={i} style={{height:8+Math.abs(Math.sin(i*2.3)*Math.cos(i*.31))*27,opacity:i<progress*28?1:.32}}/>)}</span></button>
 {failed&&<p role="alert">Audio unavailable. Read the conversation below.</p>}
 <details ref={transcript}><summary>Read the call transcript</summary>{lines.map((line,i)=><p key={line}><b>{i%2?"Caller":"Sara"}</b> {line}</p>)}</details>
 </div></div>
}

export function MissedCalls({initial,industry}:{initial:number;industry:string}){
 const changed=useRef(false);
 const [calls,setCalls]=useState("12"), [rate,setRate]=useState(25),[value,setValue]=useState(String(initial)),[currency,setCurrency]=useState("USD");
 const bookings=Number(calls)*rate/100;
 const money=new Intl.NumberFormat("en-US",{style:"currency",currency,maximumFractionDigits:0});
 function numberInput(label:string,v:string,update:(s:string)=>void){
  return <label>{label}<input type="number" inputMode="numeric" min="0" max="1000000" value={v} onChange={e=>{const x=e.currentTarget.value;update(x===""?"":String(Math.max(0,Math.min(1000000,Math.trunc(Number(x))))))}}/></label>
 }
 return <section className="industry-calc" id="missed-calls"><div className="container-site industry-grid">
 <div><small>Missed call calculator</small><h2>What could those calls be worth?</h2>
 <p>Try your own numbers. Starting values are examples. Changing currency only changes the label.</p>
 <div className="calc-fields" onChange={()=>{if(!changed.current){changed.current=true;measure(industry,"calculator")}}}>
 {numberInput("Missed calls per month",calls,setCalls)}
 {numberInput("Average booking value",value,setValue)}
 <label>Currency<select value={currency} onChange={e=>setCurrency(e.target.value)}>{["USD","EUR","GBP","CAD","AUD","NZD","AED","SGD","INR","PKR","ZAR"].map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Share likely to book · {rate}%<input type="range" min="0" max="100" value={rate} onChange={e=>setRate(+e.target.value)}/></label>
 </div></div>
 <div className="calc-total"><small>Potential revenue per month · {currency}</small>
 <output aria-live="polite">{calls!==""&&value!==""?money.format(bookings*Number(value)):"Enter both values"}</output>
 <p>{calls!==""&&value!==""&&<>{+calls} calls × {rate}% × {money.format(+value)} per booking</>}</p>
 <p>This estimates the gross value of missed opportunities. Actual bookings and revenue may differ.</p>
 <a href="#try-sara">Preview my greeting <ArrowRight size={17}/></a>
 </div></div></section>
}
