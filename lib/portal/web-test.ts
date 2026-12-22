import type { CallCreateWebCallParams } from "retell-sdk/resources/call";
import type { Profile } from "./profile";

export const TEST_DURATION_MS = 120000;

/** Call-level overrides never mutate the production agent or phone routing. */
export function webTestRequest(
  agentId: string,
  llmId: string,
  llmVersion: number | undefined,
  profile: Pick<Profile, "agent" | "business" | "greeting" | "voice" | "speed">,
): CallCreateWebCallParams {
  return {
    agent_id: agentId,
    agent_override: {
      agent: {
        response_engine: {
          type: "retell-llm",
          llm_id: llmId,
          ...(llmVersion !== undefined ? { version: llmVersion } : {}),
        },
        voice_id: profile.voice,
        voice_speed: profile.speed,
        max_call_duration_ms: TEST_DURATION_MS,
        data_storage_setting: "basic_attributes_only",
        post_call_analysis_data: null,
        post_session_tools: null,
        webhook_url: null,
        webhook_events: [],
      },
      retell_llm: {
        start_speaker: "agent",
        begin_message:
          "This is a voice test for " +
          profile.business +
          ". I'm " +
          profile.agent +
          ". No bookings or other live actions will be made. " +
          (profile.greeting || "How can I help?"),
        // This is a standalone conversation test, with no custom/live tools.
        general_tools: [
          {
            type: "end_call",
            name: "end_call",
            description: "End the test when the caller says goodbye.",
          },
        ],
      },
    },
    metadata: { source: "sara-studio-web-test" },
  };
}
