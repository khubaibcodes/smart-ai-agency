export type StoryBeat = {
  src: string;
  alt: string;
  label: string;
  /** Short headline beside the photo. */
  line: string;
  /** What the screen is showing, placed to the right of the image. */
  note: string;
};

export const STORY_BEATS: StoryBeat[] = [
  {
    src: "/sara/dental.webp",
    label: "Dental",
    alt: "Dentist at work",
    line: "You’re with a patient.",
    note: "Sara books a cleaning for tomorrow at 10 AM.",
  },
  {
    src: "/sara/salon.webp",
    label: "Salon",
    alt: "Stylist cutting hair",
    line: "You’re styling a client’s hair.",
    note: "Sara finds a 2 PM opening and texts the details.",
  },
  {
    src: "/sara/hvac.webp",
    label: "Heating & AC",
    alt: "Technician servicing an air conditioner",
    line: "You’re finishing a repair.",
    note: "Sara books tomorrow’s AC service for 10 AM.",
  },
];
