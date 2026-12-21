import pages from "./industries.json";
export const scenes = {
  "Hair salon": "Are you booking a cut, colour or consultation?",
  "Dental clinic": "Is this your first appointment with us or a return visit?",
  "Heating & AC":
    "Which suburb is the unit in, and when would you like a service?",
  "Fitness studio": "Would you like to book a studio tour or try a class?",
  "Auto detailing": "What type of vehicle would you like detailed?",
  "Carpet cleaning": "How many rooms would you like us to quote for?",
  Plumbing: "Which suburb is the job in, and what needs fixing?",
  "Real estate": "Which property would you like to inspect?",
  Electrical: "What type of electrical work do you need, and in which suburb?",
  Physiotherapy: "Is this an initial visit or a follow-up appointment?",
  Automotive: "What type of vehicle do you have, and what service do you need?",
  Cleaning: "What kind of clean do you need and how large is the property?",
  Other: "What service are you interested in, and when can we call you back?",
};
export function industryGreeting(business:string,industry:keyof typeof scenes,landing?:string) {
  const match=pages.find(p=>p.slug===landing && p.scene===industry);
  return match ? `Hi, thanks for calling ${business || "your business"}. This is Sara. ${match.question}` : greeting(business,industry);
}
export const permission =
  "Yes, send me up to two personalised follow-up emails with Sara tips and offers from Smart AI Solutions. I can unsubscribe anytime.";
export const requestCopy =
  "Send me a confirmation link and, after I confirm, one email with my Sara demo and AI receptionist opportunity report.";
export const greeting = (business: string, industry: keyof typeof scenes) =>
  `Hi, thanks for calling ${business || "your business"}. This is Sara. ${scenes[industry]}`;
