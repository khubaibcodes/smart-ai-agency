/**
 * Chooses which of the visitor's device voices speaks for the receptionist.
 *
 * Browsers don't say whether a voice is male or female, so this goes by the
 * names Windows, Apple, Google and Microsoft Edge give their English voices.
 */
export type VoiceKind = "female" | "male";

type DeviceVoice = Pick<SpeechSynthesisVoice, "name" | "lang">;

const NAMES: Record<VoiceKind, RegExp> = {
  female:
    /\b(female|google us english|zira|aria|jenny|michelle|ana|eva|ava|emma|catherine|natasha|molly|hazel|susan|sonia|libby|maisie|heather|linda|clara|heera|neerja|emily|leah|samantha|karen|moira|tessa|fiona|veena|kate|serena|martha|allison|nicky|victoria|zoe|joelle|stephanie|matilda|isha)\b/i,
  male: /\b(male|david|mark|george|james|richard|guy|christopher|eric|roger|steffan|andrew|brian|ryan|thomas|william|liam|mitchell|connor|prabhat|ravi|sam|luke|wayne|alex|fred|daniel|oliver|gordon|lee|rishi|aaron|arthur|tom|evan|nathan|ralph|albert|junior|reed|rocko|eddy|grandpa|bruce|jamie|malcolm)\b/i,
};

/**
 * The right kind of voice matters more than the accent. A voice whose name
 * says nothing, as on Android, is the next choice. Returns null rather than a
 * voice known to be the wrong kind.
 */
export function pickVoice<T extends DeviceVoice>(
  voices: readonly T[],
  kind: VoiceKind,
  locale = "en-US",
): T | null {
  const lang = (voice: T) => voice.lang.replace("_", "-").toLowerCase();
  const english = voices.filter((voice) => /^en\b/.test(lang(voice)));
  const closest = (list: T[]) =>
    list.find((voice) => lang(voice) === locale.toLowerCase()) ?? list[0];
  const wrong = NAMES[kind === "female" ? "male" : "female"];
  return (
    closest(english.filter((voice) => NAMES[kind].test(voice.name))) ??
    closest(english.filter((voice) => !wrong.test(voice.name))) ??
    null
  );
}

/**
 * Calls `speak` with the device's voices. Chrome and Edge report none until they
 * have loaded, and speaking before then uses the default voice, often a man's.
 * When voices are ready it runs at once, because iPhones only speak from a tap.
 */
export function withVoices(speak: (voices: SpeechSynthesisVoice[]) => void) {
  const synth = window.speechSynthesis;
  const ready = synth.getVoices();
  if (ready.length) {
    speak(ready);
    return;
  }
  const finish = () => {
    window.clearTimeout(timer);
    synth.removeEventListener?.("voiceschanged", finish);
    speak(synth.getVoices());
  };
  const timer = window.setTimeout(finish, 1500);
  synth.addEventListener?.("voiceschanged", finish);
}
