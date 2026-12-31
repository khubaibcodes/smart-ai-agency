import { createPageMetadata } from "@/lib/seo";
import { COST_PAGE } from "@/lib/constants/aeo";
import SeoLandingPage from "@/components/sections/SeoLandingPage";
import { ArticleSchema } from "@/components/ui/json-ld";

export const metadata = createPageMetadata({
  title: COST_PAGE.title,
  description: COST_PAGE.description,
  path: COST_PAGE.path,
});

export default function AiReceptionistCostPage() {
  return (
    <>
      <ArticleSchema
        title={COST_PAGE.h1}
        description={COST_PAGE.description}
        path={COST_PAGE.path}
        published={COST_PAGE.checked}
      />
      <SeoLandingPage content={COST_PAGE} />
    </>
  );
}
