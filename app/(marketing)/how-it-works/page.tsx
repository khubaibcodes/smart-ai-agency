import { createPageMetadata } from "@/lib/seo";
import { HOW_IT_WORKS_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";

export const metadata = createPageMetadata({
  title: HOW_IT_WORKS_PAGE.title,
  description: HOW_IT_WORKS_PAGE.description,
  path: HOW_IT_WORKS_PAGE.path,
});

export default function HowItWorksPage() {
  return <SeoLandingPage content={HOW_IT_WORKS_PAGE} />;
}
