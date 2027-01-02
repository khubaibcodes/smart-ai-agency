import type { Metadata } from "next";
import HomePricing from "@/components/sections/HomePricing";
import { NEW_YEAR_OFFER } from "@/lib/constants/pricing";

/**
 * Owner-only preview of the proposed New Year offer. Not linked anywhere, not
 * in the sitemap and marked noindex. Once NEW_YEAR_OFFER.status is "approved"
 * the same panel shows on /pricing and the homepage, and this page can go.
 */
export const metadata: Metadata = {
  title: { absolute: "New Year offer preview | Smart AI Solutions" },
  robots: { index: false, follow: false },
};

export default function NewYearPreviewPage() {
  return (
    <div className="pt-[var(--navbar-h)]">
      <div className="container-site mt-8">
        <p className="border border-dashed border-amber-600 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          {NEW_YEAR_OFFER.status === "approved"
            ? "This offer is approved and shows on the live pricing page."
            : "Preview for approval. Visitors to the live site do not see this offer until it is approved."}
        </p>
      </div>
      <HomePricing forceOffer headingLevel="h1" />
    </div>
  );
}
