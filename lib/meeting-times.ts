/**
 * When visitors can book the free call.
 *
 * The team is in Pakistan. Two windows there give most visitors a daytime slot:
 * the morning one suits New Zealand and Australia, the evening one suits the UK
 * and the US. The server checks a booking against the same list.
 */
export const TEAM_ZONE = "Asia/Karachi";

/** Start and end hour of each window, Pakistan time, Monday to Friday. */
const WINDOWS = [
  [7, 10],
  [18, 22],
] as const;

/** A visitor is only shown times that fall in their own working day. */
const DAY_START = 8;
const DAY_END = 18;

const SLOT = 1800;
const NOTICE = 12 * 3600;
const AHEAD = 21 * 86400;

function clock(timeZone?: string) {
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    hourCycle: "h23",
  });
  return (slot: number) => {
    const parts = format.formatToParts(slot * 1000);
    const read = (type: string) =>
      parts.find((part) => part.type === type)?.value ?? "";
    return { hour: Number(read("hour")), day: read("weekday") };
  };
}

/** Every slot the team offers, as Unix seconds. */
export function openSlots(now = Date.now() / 1000): number[] {
  const at = clock(TEAM_ZONE);
  const open: number[] = [];
  for (
    let slot = Math.ceil((now + NOTICE) / SLOT) * SLOT;
    slot < now + AHEAD;
    slot += SLOT
  ) {
    const { hour, day } = at(slot);
    if (day === "Sat" || day === "Sun") continue;
    if (WINDOWS.some(([from, to]) => hour >= from && hour < to))
      open.push(slot);
  }
  return open;
}

/**
 * The slots that fall between 8 am and 6 pm for the visitor. Someone with no
 * daytime match sees every slot, which is better than an empty calendar.
 */
export function daytimeSlots(slots: number[], timeZone?: string): number[] {
  const at = clock(timeZone);
  const daytime = slots.filter((slot) => {
    const { hour } = at(slot);
    return hour >= DAY_START && hour < DAY_END;
  });
  return daytime.length ? daytime : slots;
}

export function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/**
 * The time as it appears in the booking emails: the customer's own time first,
 * then ours, because the team gets the same words.
 */
export function slotLabel(slot: number, timeZone = TEAM_ZONE): string {
  const write = (zone: string, options: Intl.DateTimeFormatOptions) =>
    new Date(slot * 1000).toLocaleString("en-GB", { timeZone: zone, ...options });
  const time = { hour: "numeric", minute: "2-digit", hour12: true } as const;
  const date = write(timeZone, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const local = `${date} at ${write(timeZone, time)}`;
  if (timeZone === TEAM_ZONE) return `${local} (Pakistan time)`;
  const place = timeZone.split("/").pop()!.replace(/_/g, " ");
  const ours = `${write(TEAM_ZONE, { weekday: "long" })} ${write(TEAM_ZONE, time)}`;
  return `${local} (${place} time), which is ${ours} in Pakistan`;
}
