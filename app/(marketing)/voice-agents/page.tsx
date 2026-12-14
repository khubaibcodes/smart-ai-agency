import { redirect } from "next/navigation";

/** Legacy path — permanent destination is the SEO voice agents page. */
export default function VoiceAgentsRedirectPage() {
  redirect("/services/voice-ai-agents");
}
