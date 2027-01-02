import { agentSnapshot } from "./profile";
import Retell from "retell-sdk";
import { type Account, Problem, external, origin, mac } from "./server";
import { z } from "zod";
export function client(key?: string) {
  if (!key) throw new Problem("Connect Retell first.");
  return new Retell({ apiKey: key, maxRetries: 0, timeout: 10000 });
}
export async function voices(key: string) {
  const rows = await client(key).voice.list();
  return rows
    // Sara uses a cascading model. OpenAI live voices require speech-to-speech.
    .filter((v) => ["platform", "elevenlabs", "cartesia"].includes(v.provider)
      && !/^openai-/i.test(v.voice_id))
    .slice(0, 120)
    .map((v) => ({
      id: v.voice_id,
      name: v.voice_name,
      gender: v.gender,
      accent: v.accent || "",
      url: v.preview_audio_url?.startsWith("https://")
        ? v.preview_audio_url
        : "",
    }));
}
export async function sync(a: Account, save: () => Promise<void>) {
  const c = a.c,
    p = c.profile;
  if (c.pendingCreation)
    throw new Problem(
      "A previous Retell " + c.pendingCreation +
        " request is unresolved. Check the workspace before creating another.",
      409,
    );
  if (!p) throw new Problem("Save your business profile first.");
  const api = client(c.retell);
  if (/^openai-/i.test(p.voice))
    throw new Problem("This voice requires a different Retell model. Reload voices and save a compatible voice first.");
  if (!c.voices?.some((v) => v.id === p.voice && v.gender === p.gender))
    throw new Problem("Select a Retell voice and save your profile.");
  if (p.booking && !c.refresh)
    throw new Problem("Connect Calendar or disable appointment booking.");
  const tool = (
    name: string,
    description: string,
    properties: Record<string, object>,
  ) => ({
    type: "custom" as const,
    name,
    description,
    url: origin + "/api/portal/tools",
    method: "POST" as const,
    headers: { "X-Sara-Tenant": a.id, "X-Sara-Key": mac("tools:" + a.id) },
    args_at_root: false,
    parameters: {
      type: "object" as const,
      properties,
      required: Object.keys(properties),
      additionalProperties: false,
    },
    max_retry: 0,
    timeout_ms: name === "book" ? 45000 : 20000,
    speak_after_execution: true,
  });
  const llmBody = {
    start_speaker: "agent" as const,
    model_config: {
      type: "cascading" as const,
      primary: { model: "gpt-5-mini" as const },
    },
    begin_message:
      "Hi, I'm " +
      p.agent +
      ", the AI receptionist at " +
      p.business +
      ". " +
      (p.greeting || "How can I help?"),
    general_prompt:
      "Speak in a " +
      p.style +
      " manner, one short question at a time. Only answer from the business facts. Never give safety or medical advice. For an emergency direct the caller to local emergency services. Do not claim transfers, follow-ups or other actions you cannot perform. " +
      (p.booking
        ? "Use availability before offering any times. State the local time zone. Repeat the exact time and get explicit caller agreement before booking with the returned numeric slot. Only announce success after confirmed true. If status is unavailable, check availability again and ask for a new choice. If status is retry, recheck availability and ask for confirmation before retrying. If status is review or a tool times out, do not book a different time or promise an appointment. Ask the caller to contact the team for verification. Never invent availability."
        : "Do not offer appointments. ") +
      " Business facts: " +
      JSON.stringify({
        industry: p.industry,
        services: p.services,
        notes: p.instructions,
        hours: [p.start, p.end],
        weekdaysSundayIsZero: p.days,
        timeZone: p.zone,
      }),
    general_tools: [
      {
        type: "end_call" as const,
        name: "end_call",
        description: "End after the caller says goodbye.",
      },
      ...(p.booking
        ? [
            tool(
              "availability",
              "Get open appointments for this business.",
              {},
            ),
            tool("book", "Reserve one explicitly confirmed appointment.", {
              slot: { type: "integer" },
              name: { type: "string" },
              phone: { type: "string" },
              confirmed: {
                type: "boolean",
                description: "Caller explicitly agreed to this exact time.",
              },
            }),
          ]
        : []),
    ],
  };
  async function checkpoint(stage: string) {
    try {
      await save();
    } catch (error) {
      if (error instanceof Problem && [401, 409].includes(error.status))
        throw error;
      throw new Problem("Could not save " + stage + ". Refresh and check the workspace before retrying.", 502);
    }
  }

  // Reserve creates with the portal's revision check. A lost response must
  // never turn a manual retry into another billable resource.
  async function provision(
    kind: "model" | "agent",
    existing: string | undefined,
    request: () => Promise<string>,
  ) {
    if (!existing) {
      c.pendingCreation = kind;
      await checkpoint("the " + kind + " reservation");
    }
    let id: string;
    try {
      id = await request();
      if (typeof id !== "string" || !id.trim() || (existing && id !== existing))
        throw new Error("Unexpected resource ID");
    } catch (error) {
      // Never forward SDK messages, request bodies or headers to the browser.
      const status = (error as { status?: unknown } | null)?.status;
      const code = typeof status === "number" && Number.isInteger(status) &&
        status >= 400 && status <= 599 ? status : 0;
      const operation = kind + (existing ? " update" : " creation");
      if ([400, 401, 403, 404, 422, 429].includes(code)) {
        if (!existing) {
          delete c.pendingCreation;
          await checkpoint("the rejected " + kind + " request");
        }
        const hint = code === 401 || code === 403 ? "Check Retell access."
          : code === 429 ? "Wait before retrying."
          : kind === "model" ? "Check the model settings." : "Check the voice and response model.";
        throw new Problem("Retell rejected " + operation + " (" + code + "). " + hint + " Refresh Sara Studio.", 502);
      }
      throw new Problem("Retell " + operation + " could not be confirmed" +
        (code ? " (" + code + ")" : "") + ". Check the workspace before retrying.", 502);
    }
    delete c.pendingCreation;
    return id;
  }
  c.llm = await provision("model", c.llm, async () => {
    const model = c.llm
      ? await api.llm.update(c.llm, llmBody)
      : await api.llm.create(llmBody);
    return model.llm_id;
  });
  // The agent reservation also persists the model ID before agent creation.
  const body = {
    agent_name: p.business + " · " + p.agent,
    response_engine: { type: "retell-llm" as const, llm_id: c.llm },
    voice_id: p.voice,
    voice_speed: p.speed,
    max_call_duration_ms: 300000,
    data_storage_setting: "basic_attributes_only" as const,
  };
  c.agent = await provision("agent", c.agent, async () => {
    const agent = c.agent
      ? await api.agent.update(c.agent, body)
      : await api.agent.create(body);
    return agent.agent_id;
  });
  c.synced = agentSnapshot(p);
  await checkpoint("the synced agent");
}
export const twilioFields = z.object({
  sid: z.string().regex(/^AC[0-9a-fA-F]{32}$/),
  token: z.string().regex(/^[a-zA-Z0-9]{32}$/),
  number: z.string().regex(/^\+[1-9]\d{7,14}$/),
});
export async function verifyLine(data: unknown) {
  const parsed = twilioFields.safeParse(data);
  if (!parsed.success)
    throw new Problem(
      "Check the account SID, token and international phone number.",
    );
  const { sid, token, number } = parsed.data;
  const options = {
    headers: {
      Authorization:
        "Basic " + Buffer.from(sid + ":" + token).toString("base64"),
    },
  };
  const rows = await external(
    "https://api.twilio.com/2010-04-01/Accounts/" +
      sid +
      "/IncomingPhoneNumbers.json?PhoneNumber=" +
      encodeURIComponent(number),
    options,
  );
  const line = rows.incoming_phone_numbers?.find(
    (r: { phone_number: string }) => r.phone_number === number,
  );
  if (!line?.capabilities?.voice || !/^TK[a-f0-9]{32}$/i.test(line.trunk_sid))
    throw new Problem(
      "Link this voice number to a Twilio Elastic SIP trunk first.",
    );
  const path = "https://trunking.twilio.com/v1/Trunks/" + line.trunk_sid;
  const [trunk, routes] = await Promise.all([
    external(path, options),
    external(path + "/OriginationUrls", options),
  ]);
  if (
    !routes.origination_urls?.some(
      (r: { enabled: boolean; sip_url: string }) =>
        r.enabled && /^sip:sip\.retellai\.com(;|$)/i.test(r.sip_url),
    ) ||
    !trunk.domain_name?.endsWith(".twilio.com")
  )
    throw new Problem(
      "Check your trunk domain and enabled Retell origination route.",
    );
  return { number, domain: trunk.domain_name };
}
