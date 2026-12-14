import { createPageMetadata } from "@/lib/seo";
import { SALONS_GYMS_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: SALONS_GYMS_PAGE.title,
  description: SALONS_GYMS_PAGE.description,
  path: SALONS_GYMS_PAGE.path,
});

export default function SalonsGymsIndustryPage() {
  return (
    <SeoLandingPage
      content={SALONS_GYMS_PAGE}
      serviceName="AI Voice Receptionist for Salons and Gyms"
    />
  );
}
