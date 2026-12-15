import { createPageMetadata } from "@/lib/seo";
import { AI_RECEPTIONIST_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: AI_RECEPTIONIST_PAGE.title,
  description: AI_RECEPTIONIST_PAGE.description,
  path: AI_RECEPTIONIST_PAGE.path,
});

export default function AiReceptionistPage() {
  return (
    <SeoLandingPage
      content={AI_RECEPTIONIST_PAGE}
      serviceName="AI Voice Receptionist"
      showStory
    />
  );
}
