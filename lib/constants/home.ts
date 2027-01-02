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
  /** Two short lines. The second is Sara's. */
  headline: ["Your hands are full.", "Sara takes the call."],
  subline:
    "Sara is an AI receptionist for small businesses. She answers when you can’t, asks what you’d ask, and sends you a note so you can ring back.",
  cta: "Watch how it works",
} as const;

/** The sample call, and the note it makes. `at` is when each part is heard. */
export const HEAR_CALL = {
  heading: "Hear a call. Watch the note fill in.",
  lead: "A customer with a leaking tap rings a plumber who’s out on a job. Sara answers.",
  note: {
    title: "While you were busy",
    rows: [
      { label: "Job", value: "Leaking tap", at: 5.6 },
      { label: "Where", value: "Richmond, in the kitchen", at: 11.6 },
      { label: "Phone", value: "The number they give", at: 16.5 },
    ],
    ticks: [
      { label: "Phoned", at: 1 },
      { label: "Please call back", at: 17.6 },
    ],
  },
} as const;

export const HOME_USE_CASES = {
  heading: "What could be on your notes",
  lead: "These are examples, not customer stories. Each time, you ring back and agree the job yourself.",
} as const;

export const HOME_CONTACT = {
  heading: "Which call would you like Sara to take?",
  lead: "Book a free 30-minute call and bring one you often miss. We’ll show you how Sara would answer it, and you can decide if it’s useful.",
  book: { label: "Book a free call", href: "/contact#book" },
  message: { label: "Send a message", href: "/contact#enquiry" },
} as const;

/**
 * The three steps every page uses to explain the service. Same facts as the
 * How it works page: you keep your number, and you ring the customer back.
 */
export const HOW_SARA_WORKS = {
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
