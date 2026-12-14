import { createPageMetadata } from "@/lib/seo";
import { HOME_SERVICES_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: HOME_SERVICES_PAGE.title,
  description: HOME_SERVICES_PAGE.description,
  path: HOME_SERVICES_PAGE.path,
});

export default function HomeServicesIndustryPage() {
  return (
    <SeoLandingPage
      content={HOME_SERVICES_PAGE}
      serviceName="AI Voice Receptionist for HVAC and Plumbing"
    />
  );
}
