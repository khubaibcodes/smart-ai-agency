import type { RetellWebClient, StartCallConfig } from "retell-client-js-sdk";

type Gateway = Required<
  Pick<StartCallConfig, "accessToken" | "callId" | "transport" | "iceServers">
>;
type VoiceClient = Pick<
  RetellWebClient,
  "startCall" | "stopCall" | "on" | "startAudioPlayback"
>;
type Dependencies = {
  load: () => Promise<null | (new () => VoiceClient)>;
  post: (
    body: object,
    signal: AbortSignal,
  ) => Promise<
    {
      approval?: string;
      expiresAt?: number;
    } & Partial<Gateway>
  >;
  microphone: () => Promise<MediaStream>;
};
export const browser: Dependencies = {
  async load() {
    if (
      !window.isSecureContext ||
      typeof RTCPeerConnection === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    )
      return null;
    // The 3.x adapter joins a server-created gateway call without a public key.
    return (await import("retell-client-js-sdk")).RetellWebClient;
  },
  async post(body, signal) {
    const response = await fetch("/api/portal/rehearsal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      redirect: "error",
      signal,
    });
    if (!response.ok) throw new Error();
    return response.json();
  },
  microphone: () => navigator.mediaDevices.getUserMedia({ audio: true }),
};

// Each controller represents one explicit click. Do not persist connection
// details, retry a failed issuance or initiate a second call on reconnect.
export function beginTest(
  revision: number,
  status: (message: string, done: boolean, resume?: () => void) => void,
  deps = browser,
) {
  const abort = new AbortController();
  let client: VoiceClient | undefined;
  let ended = false;
  const finish = (message = "Test stopped.") => {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    abort.abort();
    try {
      client?.stopCall();
    } catch {
      /* Already disconnected. */
    }
    client = undefined;
    status(message, true);
  };
  let timer = setTimeout(() => finish("Setup timed out."), 45000);
  const fail = () =>
    finish(
      "Test unavailable. Check microphone permission and ask the agency to review access.",
    );
  async function run() {
    const Client = await deps.load();
    if (ended || !Client) return fail();
    const { approval } = await deps.post(
      { op: "prepare", revision },
      abort.signal,
    );
    if (ended || !approval) return fail();
    const stream = await deps.microphone();
    stream.getTracks().forEach((track) => track.stop());
    if (ended) return;
    client = new Client();
    client.on("call_ended", () => finish("Test ended."));
    client.on("error", fail);
    client.on("call_started", () => {
      if (!ended) status("Connected. Waiting for audio…", false);
    });
    client.on("call_ready", () => {
      if (ended) return;
      const resume = () => {
        if (ended) return;
        client
          ?.startAudioPlayback()
          .then(() => {
            if (!ended) status("Audio enabled.", false);
          })
          .catch(() => {
            if (!ended)
              status("Check your browser’s audio permissions.", false, resume);
          });
      };
      status(
        "Speak to your receptionist. If you cannot hear audio, enable playback.",
        false,
        resume,
      );
    });
    const grant = await deps.post(
      { op: "issue", revision, approval, consent: true },
      abort.signal,
    );
    if (ended) return;
    const { accessToken, callId, iceServers, transport, expiresAt } = grant;
    if (
      !accessToken ||
      !callId ||
      transport !== "gateway" ||
      !iceServers ||
      !expiresAt ||
      expiresAt <= Date.now() ||
      expiresAt > Date.now() + 120000
    )
      return fail();
    clearTimeout(timer);
    timer = setTimeout(() => finish("Test time ended."), 60000);
    await client.startCall({ accessToken, callId, iceServers, transport });
  }
  void run().catch(fail);
  return () => finish();
}
