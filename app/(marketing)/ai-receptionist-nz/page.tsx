import { createPageMetadata } from "@/lib/seo";
import { NZ_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: NZ_PAGE.title,
  description: NZ_PAGE.description,
  path: NZ_PAGE.path,
});

export default function AiReceptionistNzPage() {
  return <SeoLandingPage content={NZ_PAGE} serviceName="AI receptionist in New Zealand" />;
}
