/* Paused from the site in January 2027 until the film is re-cut with up-to-date claims. */
/**
 * The 60-second brand film, its sources and its spoken script.
 *
 * The film's captions are burned into the picture, which is good for a muted
 * autoplay but invisible to everyone who isn't watching it: screen readers,
 * search crawlers and the answer engines this site is written for all see an
 * opaque binary. The script below is the same words as real text, so the page
 * still says what the film says. It also feeds the VideoObject transcript.
 *
 * No `.vtt` track on purpose: the captions are already painted into every
 * frame, so a second set would sit on top of the first.
 */

export type PromoChapter = {
  /** Seconds from the start — used for the transcript's time markers. */
  at: number;
  text: string;
};

export const PROMO_VIDEO = {
  title: "Meet Sara, the AI voice receptionist",
  /** Shown under the heading, in our own voice rather than the film's. */
  summary:
    "A one-minute look at the problem Sara solves: the calls that come in while your hands are full, and what happens to them once she picks up.",
  duration: 60,
  /** ISO 8601, for VideoObject. */
  durationIso: "PT1M",
  /** Sources in preference order — the browser takes the first it can play. */
  sources: [
    { src: "/video/sara-promo.webm", type: "video/webm; codecs=av01.0.05M.08" },
    { src: "/video/sara-promo.mp4", type: "video/mp4" },
  ],
  poster: "/video/sara-promo-poster.webp",
  width: 1280,
  height: 720,
  /** Published date for VideoObject; the film was produced for launch. */
  uploadDate: "2027-01-01",
} as const;

export const PROMO_TRANSCRIPT: PromoChapter[] = [
  { at: 0, text: "Every time your hands are full and the phone goes unanswered, another customer calls your competitor." },
  { at: 9, text: "Not anymore. Meet your AI voice receptionist — engineered for local businesses." },
  { at: 18, text: "While your hands stay on the craft, our AI answers in under a second. Natural human conversation. Instant qualification." },
  { at: 27, text: "And appointments booked directly to your calendar — automatically. Even at midnight. Even on weekends." },
  { at: 38, text: "Every caller gets a five-star experience — zero hold times, zero missed bookings." },
  { at: 48, text: "The result? Packed schedules, higher revenue, and unstoppable local growth — while you focus on what you do best." },
];

/** Flat text for the VideoObject transcript property. */
export const PROMO_TRANSCRIPT_TEXT = PROMO_TRANSCRIPT.map((line) => line.text).join(" ");
