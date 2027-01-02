import industries from "../industries.json";
import { sampleLines } from "../sara-demo";

/**
 * Homepage copy, ordered by the four questions a busy owner asks:
 * What does Sara do? Can I hear a call? What will it cost? How do I reach you?
 */
const plumber = industries.find((page) => page.slug === "plumbers")!;
const [hello, job, question, answer, number] = sampleLines(plumber);

/**
 * The call the hero plays: Sara takes a message for a plumber. `at` is the
 * second each line starts in the recording. Use a call that ends in a callback.
 * The older samples end with Sara booking a job, which she can't do yet.
 */
export const HOME_CALL = {
  audioSrc: "/sara/plumbers.mp3",
  context: "Plumber · out on a job",
  turns: [
    { speaker: "agent", at: 0, text: hello },
    { speaker: "caller", at: 4.3, text: job },
    { speaker: "agent", at: 7.4, text: question },
    { speaker: "caller", at: 10.6, text: answer },
    { speaker: "agent", at: 14.4, text: number },
  ],
} as const;

export const HOME_HERO = {
  kicker: "AI receptionist for small businesses",
  headline: "Who answers when your team is already with a customer?",
  subline:
    "Hear Sara take a call, ask what the caller needs and send a note, so you can ring back ready.",
  cta: "Hear Sara answer a call",
  demoLabel: "Scripted plumbing demo",
  /** The three moments of the call. Each lights up when the recording reaches it. */
  moments: [
    { label: "Caller needs", value: "Help with a leaking tap", at: 4.3 },
    { label: "Sara asks", value: "Which suburb, and where the leak is", at: 7.4 },
    { label: "Your note", value: "Kitchen tap leaking in Richmond. Please call back.", at: 14.4 },
  ],
} as const;

export const HOME_USE_CASES = {
  eyebrow: "Business use cases",
  heading: "Calls Sara can take for your business",
  lead: "These are examples, not customer stories. In each one, you ring back and agree the job yourself.",
} as const;

export const HOME_PRICING = {
  eyebrow: "Pricing",
  heading: "What will it cost?",
  lead: "One setup price, then one monthly price, in US dollars. You’ll have everything in writing before you pay.",
} as const;

export const HOME_CONTACT = {
  eyebrow: "Contact",
  heading: "Talk to the team that sets Sara up",
  lead: "Call us, or book a free 30-minute call and bring a call you often miss.",
  book: { label: "Book a free call", href: "/contact#book" },
  message: { label: "Send a message", href: "/contact#enquiry" },
} as const;

/**
 * The three steps every page uses to explain the service. Same facts as the
 * How it works page: you keep your number, and you ring the customer back.
 */
export const HOW_SARA_WORKS = {
  eyebrow: "How it works",
  heading: "Three steps, and you keep your number",
  steps: [
    {
      heading: "You divert the calls you miss",
      body: "Callers ring the number they already know. Calls you can’t answer go to Sara instead of voicemail. We check that your phone provider supports this before you pay.",
    },
    {
      heading: "Sara answers and asks your questions",
      body: "She says she’s an AI assistant, then asks the questions you chose, such as the suburb and the job.",
    },
    {
      heading: "You get a clear note",
      body: "It has the caller’s name, number and what they need. You ring back and agree the time yourself.",
    },
  ],
} as const;
