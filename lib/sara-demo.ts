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
  Other: "What service are you interested in, and when can we call you back?",
};
export const permission =
  "Email me occasional tips and offers from Smart AI Solutions. I can unsubscribe anytime.";
export const requestCopy =
  "Send me a confirmation link and, after I confirm, one personalised Sara demo by email.";
export const greeting = (business: string, industry: keyof typeof scenes) =>
  `Hi, thanks for calling ${business || "your business"}. This is Sara. ${scenes[industry]}`;
