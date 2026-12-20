import pages from "@/lib/industries.json";
import Link from "next/link";
import { SEO_HUB_LINKS } from "@/lib/constants/content";

/** Compact internal-link hub for crawl paths between SEO landings. */
export default function SeoHubLinks({
  title = "Explore by need",
}: {
  title?: string;
}) {
  return (
    <section className="bg-[linear-gradient(180deg,#F7FAFF_0%,#EEF4FC_100%)] py-12 md:py-16">
      <div className="container-site">
        <p className="mono-label text-center md:text-left">{title}</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
          {pages.map(p=><li key={p.slug}><Link className="inline-flex min-h-11 items-center rounded-full border border-blue-200 bg-white px-4 text-sm font-semibold text-blue-800 hover:bg-blue-50" href={"/ai-receptionist-for-"+p.slug}>Sara for {p.label}</Link></li>)}
          {SEO_HUB_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-full bg-brand-primary px-4 text-sm font-semibold text-white shadow-sm shadow-brand-primary/20 transition-colors hover:bg-brand-primary-dark"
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
