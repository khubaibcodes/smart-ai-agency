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
    note: "Sara notes a new patient who’d like a Thursday morning.",
  },
  {
    src: "/sara/salon.webp",
    label: "Salon",
    alt: "Stylist cutting hair",
    line: "You’re styling a client’s hair.",
    note: "Sara notes the service, the day and a number to ring back.",
  },
  {
    src: "/sara/hvac.webp",
    label: "Heating & AC",
    alt: "Technician servicing an air conditioner",
    line: "You’re finishing a repair.",
    note: "Sara notes the type of system and the best time to call.",
  },
];
