import { createPageMetadata } from "@/lib/seo";
import { WHATSAPP_AI_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: WHATSAPP_AI_PAGE.title,
  description: WHATSAPP_AI_PAGE.description,
  path: WHATSAPP_AI_PAGE.path,
});

export default function WhatsappAiAgentsPage() {
  return (
    <SeoLandingPage content={WHATSAPP_AI_PAGE} serviceName="WhatsApp AI Agents" />
  );
}
