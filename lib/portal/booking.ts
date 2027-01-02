/** Booking orchestration. Provider and storage adapters are injected for offline tests. */
export type Booking = {
  slot: number;
  end: number;
  ref: string;
  attempt: string;
  calendarKey: string;
  name: string;
  phone: string;
};

export type Reservation = {
  slot: number;
  end: number;
  ref: string;
  attempt: string | null;
  calendarKey: string | null;
  state: "checking" | "pending" | "confirmed";
};

export type BookingResult =
  | { confirmed: true; slot: number }
  | {
      confirmed: false;
      status: "unavailable" | "retry" | "review";
      message: string;
    };

type Event = {
  id?: string;
  status?: string;
  start?: { dateTime?: string };
  end?: { dateTime?: string };
};
export type WriteResult =
  | { kind: "created"; event: Event }
  | { kind: "rejected" }
  | { kind: "unknown" };

export type BookingDeps = {
  lookup: (ref: string) => Promise<Reservation | null>;
  free: () => Promise<boolean>;
  reserve: (b: Booking) => Promise<boolean>;
  begin: (b: Booking) => Promise<void>;
  release: (b: Booking) => Promise<void>;
  confirm: (r: Reservation) => Promise<void>;
  insert: (b: Booking) => Promise<WriteResult>;
  retrieve: (ref: string) => Promise<Event | null>;
};

const unavailable: BookingResult = {
  confirmed: false,
  status: "unavailable",
  message:
    "That time is no longer available. Check availability and ask the caller to choose another time.",
};
const retry: BookingResult = {
  confirmed: false,
  status: "retry",
  message:
    "No appointment was created. Check availability again before retrying.",
};
const review: BookingResult = {
  confirmed: false,
  status: "review",
  message:
    "Booking could not be verified. Do not promise an appointment or book another time for this call. Ask the caller to contact the team to verify.",
};

export function matchesEvent(r: Reservation, event: Event | null): boolean {
  return (
    event?.id === r.ref &&
    event.status === "confirmed" &&
    Date.parse(event.start?.dateTime || "") === r.slot * 1000 &&
    Date.parse(event.end?.dateTime || "") === r.end * 1000
  );
}

/** An uncertain write stays reserved; only a matching event can confirm it. */
export async function bookAppointment(
  b: Booking,
  d: BookingDeps,
): Promise<BookingResult> {
  const success = (r: Reservation): BookingResult => ({
    confirmed: true,
    slot: r.slot,
  });
  const reconcile = async (r: Reservation): Promise<BookingResult> => {
    if (
      r.calendarKey !== b.calendarKey ||
      !r.attempt ||
      r.ref !== b.ref ||
      r.slot !== b.slot ||
      r.end !== b.end
    )
      return review;
    if (r.state === "confirmed") return success(r);
    if (r.state !== "pending") return review;
    try {
      if (!matchesEvent(r, await d.retrieve(r.ref))) return review;
      await d.confirm(r);
      return success(r);
    } catch {
      return review;
    }
  };
  const prior = await d.lookup(b.ref);
  if (prior) return reconcile(prior);

  // Reserve a short-lived checking phase. Only the winner can begin an event write.
  try {
    if (!(await d.reserve(b))) {
      const conflicting = await d.lookup(b.ref);
      return conflicting ? reconcile(conflicting) : unavailable;
    }
  } catch {
    // A lost storage response may have created a checking row. No Google write
    // has been attempted; deleting our own attempt (or letting it expire) is safe.
    try {
      await d.release(b);
      return retry;
    } catch {
      // A different request may have won the reservation.
      return review;
    }
  }

  // Read-only provider failures and stale availability cannot strand the reservation.
  let free: boolean;
  try {
    free = await d.free();
  } catch {
    try {
      await d.release(b);
      return retry;
    } catch {
      return review;
    }
  }
  if (!free) {
    try {
      await d.release(b);
      return unavailable;
    } catch {
      return review;
    }
  }
  try {
    await d.begin(b);
  } catch {
    // Even if the transition succeeded, this attempt has not called Google.
    try {
      await d.release(b);
      return retry;
    } catch {
      return review;
    }
  }
  const r: Reservation = { ...b, state: "pending" };
  let result: WriteResult;
  try {
    result = await d.insert(b);
  } catch {
    result = { kind: "unknown" };
  }
  if (result.kind === "rejected") {
    // Only a definitive provider rejection is safe to release.
    try {
      await d.release(b);
      return retry;
    } catch {
      return review;
    }
  }
  if (result.kind === "created" && matchesEvent(r, result.event)) {
    try {
      await d.confirm(r);
      return success(r);
    } catch {
      // Google may have created the event even if the local write failed.
      return review;
    }
  }
  return reconcile(r);
}

export function isFree(
  slot: number,
  end: number,
  busy: { start: number; end: number }[],
) {
  return !busy.some((b) => b.start < end && b.end > slot);
}
