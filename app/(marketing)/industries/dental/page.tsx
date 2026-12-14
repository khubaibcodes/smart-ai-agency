import { createPageMetadata } from "@/lib/seo";
import { DENTAL_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: DENTAL_PAGE.title,
  description: DENTAL_PAGE.description,
  path: DENTAL_PAGE.path,
});

export default function DentalIndustryPage() {
  return (
    <SeoLandingPage
      content={DENTAL_PAGE}
      serviceName="AI Voice Receptionist for Dental Practices"
    />
  );
}
