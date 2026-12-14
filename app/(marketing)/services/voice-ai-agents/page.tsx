import { createPageMetadata } from "@/lib/seo";
import { VOICE_AI_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: VOICE_AI_PAGE.title,
  description: VOICE_AI_PAGE.description,
  path: VOICE_AI_PAGE.path,
});

export default function VoiceAiAgentsPage() {
  return (
    <SeoLandingPage content={VOICE_AI_PAGE} serviceName="AI Voice Agents" />
  );
}
