import { createPageMetadata } from "@/lib/seo";
import { TRADES_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: TRADES_PAGE.title,
  description: TRADES_PAGE.description,
  path: TRADES_PAGE.path,
});

export default function TradesIndustryPage() {
  return (
    <SeoLandingPage content={TRADES_PAGE} serviceName="AI Phone Agent for Trades" />
  );
}
