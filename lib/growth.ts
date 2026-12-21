import channels from "./traffic-channels.json";

export function sourceChannel(){
  const requested=new URLSearchParams(location.search).get("utm_source")?.toLowerCase();
  if(requested&&channels.includes(requested))return requested;
  if(!document.referrer)return "direct";
  const url=new URL(document.referrer);
  if(url.origin===location.origin)return url.pathname.startsWith("/resources")?"guide":"direct";
  return channels.slice(1,7).find(c=>url.hostname.split(".").includes(c))||"other";
}
export function measure(industry:string,event:"view"|"play"|"calculator"|"share"|"guide"){
  if(navigator.doNotTrack==="1"||(navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl)return;
  void fetch("https://sara-growth.smart-ai-sara-mail.workers.dev/activity",{
    method:"POST",credentials:"omit",referrerPolicy:"no-referrer",keepalive:true,
    headers:{"Content-Type":"text/plain"},
    body:JSON.stringify({industry,event,channel:sourceChannel()})
  }).catch(()=>{});
}
