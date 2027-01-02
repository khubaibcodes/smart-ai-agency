/**
 * The 48-second film on the home page, its files and its spoken script.
 *
 * The words on screen are part of the picture, so the script is also here as
 * text for screen readers, search engines and anyone who prefers to read.
 *
 * It only shows what Sara does today (see SARA_SCOPE). If that changes, make
 * the film again before changing these words: they must match what is said.
 */
export type PromoLine = {
  /** Seconds from the start. */
  at: number;
  who: "Sara" | "Caller";
  text: string;
};

export const PROMO_VIDEO = {
  title: "What Sara does when you can’t pick up",
  summary:
    "A 48-second film. A customer rings while you’re busy, Sara answers, and you get a note so you can ring back.",
  seconds: 48,
  /** ISO 8601, for VideoObject. */
  durationIso: "PT48S",
  /** In preference order. The browser takes the first it can play. */
  sources: [
    { src: "/video/what-sara-does.webm", type: 'video/webm; codecs="vp9,opus"' },
    { src: "/video/what-sara-does.mp4", type: "video/mp4" },
  ],
  poster: "/video/what-sara-does.webp",
  width: 1280,
  height: 720,
  uploadDate: "2027-01-02",
} as const;

export const PROMO_TRANSCRIPT: PromoLine[] = [
  { at: 0, who: "Sara", text: "Your phone rings. Your hands are full, and you can’t pick up." },
  { at: 5, who: "Sara", text: "So the call comes to me. I’m Sara, an AI assistant for small businesses." },
  { at: 11, who: "Sara", text: "Hi, you’ve reached Example Plumbing. I’m Sara, an AI assistant. What can I help with?" },
  { at: 17, who: "Caller", text: "Hi. My kitchen tap is leaking." },
  { at: 20, who: "Sara", text: "Which suburb are you in, and what’s the best number to call you back on?" },
  { at: 24, who: "Caller", text: "I’m in Richmond. This number is fine." },
  { at: 28, who: "Sara", text: "Then I write it all down, and send you a note." },
  { at: 31, who: "Sara", text: "You see who called and what they need. You ring back when your hands are free." },
  { at: 36, who: "Sara", text: "I don’t book jobs for you yet. You agree the time and the price yourself." },
  { at: 41, who: "Sara", text: "Want to hear how I’d answer your calls? Book a free call with my team." },
];

/** Flat text for the VideoObject transcript property. */
export const PROMO_TRANSCRIPT_TEXT = PROMO_TRANSCRIPT.map((l) => `${l.who}: ${l.text}`).join(" ");
