import { createPageMetadata } from "@/lib/seo";
import { PRICING_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: PRICING_PAGE.title,
  description: PRICING_PAGE.description,
  path: PRICING_PAGE.path,
});

export default function PricingPage() {
  return <SeoLandingPage content={PRICING_PAGE} />;
}
