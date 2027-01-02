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
/**
 * How Sara opens every call. She says she's an AI before anything else, so this
 * line stays first wherever a greeting is shown or spoken.
 */
export const greeting = (business: string, agent = "Sara") =>
  `Hi, you’ve reached ${business || "your business"}. I’m ${agent}, an AI assistant. The team is busy right now, so I’ll take the details for them. What can I help with?`;

/** The words of a recorded sample call, in order. Sara speaks first. */
export const sampleLines = (page: (typeof pages)[number]) => [
  "Hi, this is Sara. How can I help you today?",
  "Hi, I’m calling about " + page.request + ".",
  page.question,
  page.answer,
  "Thank you. What’s the best number for the team to call you back on?",
];

/** The samples were recorded before the AI line was added to the greeting. */
export const sampleNote =
  "This is a scripted sample. On real calls, Sara says she’s an AI assistant at the start.";

export const permission =
  "Yes, send me up to two personalised follow-up emails with Sara tips and offers from Smart AI Solutions. I can unsubscribe anytime.";
export const requestCopy =
  "Send me a confirmation link and, after I confirm, one email with my Sara demo and AI receptionist opportunity report.";
