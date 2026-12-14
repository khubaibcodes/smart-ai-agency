import Link from "next/link";
import { SEO_HUB_LINKS } from "@/lib/constants/content";

/** Compact internal-link hub for crawl paths between SEO landings. */
export default function SeoHubLinks({
  title = "Explore by need",
}: {
  title?: string;
}) {
  return (
    <section className="border-b border-border py-8 md:py-10">
      <div className="container-site">
        <p className="mono-label text-center md:text-left">{title}</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
          {SEO_HUB_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-sm text-secondary transition-colors hover:border-brand-primary/35 hover:text-brand-primary"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
