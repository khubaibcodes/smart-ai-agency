import { type Account } from "./server";
import { calendar } from "./calendar";
import { client } from "./providers";

export type HealthItem = {
  provider: string;
  status: "pass" | "missing" | "fail";
  detail: string;
};

export async function integrationHealth(a: Account): Promise<HealthItem[]> {
  const c = a.c;
  const check = async (
    provider: string,
    configured: boolean,
    run: () => Promise<boolean>,
    pass: string,
    fail: string,
  ): Promise<HealthItem> => {
    if (!configured)
      return { provider, status: "missing", detail: "Configuration required." };
    try {
      if (await run()) return { provider, status: "pass", detail: pass };
    } catch {
      /* Do not disclose upstream errors or credentials. */
    }
    return { provider, status: "fail", detail: fail };
  };
  return Promise.all([
    check(
      "Retell agent",
      !!(c.retell && c.agent && c.llm && c.profile),
      async () => {
        const api = client(c.retell);
        const [agent, llm] = await Promise.all([
          api.agent.retrieve(c.agent!),
          api.llm.retrieve(c.llm!),
        ]);
        return (
          agent.agent_id === c.agent &&
          agent.response_engine.type === "retell-llm" &&
          agent.response_engine.llm_id === c.llm &&
          llm.llm_id === c.llm &&
          agent.voice_id === c.profile!.voice &&
          JSON.stringify(c.profile) === c.synced
        );
      },
      "Saved agent and voice are linked.",
      "Agent, voice or saved profile do not match. Sync the agent.",
    ),
    check(
      "Retell inbound route",
      !!(c.retell && c.phone && c.agent),
      async () => {
        const line = await client(c.retell).phoneNumber.retrieve(c.phone!);
        const agents = line.inbound_agents || [];
        return (
          line.phone_number === c.phone &&
          agents.length === 1 &&
          agents[0].agent_id === c.agent &&
          agents[0].weight === 1
        );
      },
      "Retell has the expected exclusive inbound assignment.",
      "The number or inbound assignment is missing or changed.",
    ),
    check(
      "Google Calendar and booking store",
      !!(c.refresh && c.profile),
      async () => {
        const result = await calendar(a, c.profile!);
        return "slots" in result && Array.isArray(result.slots);
      },
      "Availability query and reservation storage responded.",
      "Reconnect Calendar or check the worker database migration.",
    ),
  ]);
}
