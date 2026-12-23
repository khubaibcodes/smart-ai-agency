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
      prepared?: boolean;
      callStarted?: boolean;
      maxDurationMs?: number;
      expiresAt?: number;
    } & Partial<Gateway>
  >;
  microphone: () => Promise<MediaStream>;
};
export function validApproval(data: Awaited<ReturnType<Dependencies["post"]>>) {
  return data?.prepared === true &&
    data.callStarted === false &&
    data.maxDurationMs === 60000 &&
    typeof data.approval === "string" &&
    /^[a-zA-Z0-9_-]{1,64}$/.test(data.approval)
    ? data.approval : undefined;
}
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
  expectedApproval: string,
  status: (message: string, done: boolean, resume?: () => void) => void,
  deps = browser,
  onIssuing?: () => void,
) {
  const abort = new AbortController();
  let client: VoiceClient | undefined;
  let ended = false;
  let issuing = false;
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
  const fail = () => finish(issuing
    ? "Retell could not confirm the voice session. This attempt may have been used."
    : "Could not confirm test access. No voice session was requested.");
  async function run() {
    const Client = await deps.load();
    if (ended) return;
    if (!Client) return finish("This browser cannot start a Retell voice test.");
    const approval = validApproval(await deps.post(
      { op: "prepare", revision },
      abort.signal,
    ));
    if (ended) return;
    if (!approval) return finish("The test window is closed. Request a new window for this workspace.");
    if (approval !== expectedApproval)
      return finish("Test approval changed. Refresh the workspace before continuing.");
    const stream = await deps.microphone().catch(() => null);
    if (!stream) return finish("Microphone access is unavailable. Check your browser permissions.");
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
    if (ended) return;
    issuing = true;
    onIssuing?.();
    const grant = await deps.post(
      { op: "issue", revision, approval, consent: true },
      abort.signal,
    );
    if (ended) return;
    const { accessToken, callId, iceServers, transport, expiresAt } = grant;
    if (
      typeof accessToken !== "string" || !accessToken.trim() ||
      typeof callId !== "string" || !callId.trim() ||
      transport !== "gateway" ||
      !Array.isArray(iceServers) ||
      typeof expiresAt !== "number" || !Number.isSafeInteger(expiresAt) ||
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
