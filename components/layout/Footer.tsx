import Image from "next/image";
import Link from "next/link";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "@/components/ui/social-icons";
import BrandLogo from "@/components/ui/brand-logo";
import ContactDetails from "@/components/common/ContactDetails";
import { AGENCY, FOOTER_COMPANY_LINKS, FOOTER_SERVICE_LINKS } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-site grid grid-cols-2 gap-x-4 gap-y-8 py-10 sm:gap-8 lg:grid-cols-4">
        <div className="col-span-2 text-center sm:text-left lg:col-span-1">
        <div className="flex justify-center sm:justify-start">
          <BrandLogo size="sm" />
        </div>
          <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed sm:mx-0">
            Sara is an AI receptionist for small businesses that miss calls while they work.
          </p>
          <div className="mt-5 flex justify-center gap-2.5 sm:justify-start">
            <a
              href={AGENCY.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={AGENCY.linkedin.label}
              className="inline-flex size-11 items-center justify-center rounded-lg border-2 border-[var(--home-ink)] transition-colors hover:bg-white"
            >
              <LinkedInIcon className="size-4" />
            </a>
            <a
              href={AGENCY.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={AGENCY.instagram.label}
              className="inline-flex size-11 items-center justify-center rounded-lg border-2 border-[var(--home-ink)] transition-colors hover:bg-white"
            >
              <InstagramIcon className="size-4" />
            </a>
            <a
              href={AGENCY.github.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={AGENCY.github.label}
              className="inline-flex size-11 items-center justify-center rounded-lg border-2 border-[var(--home-ink)] transition-colors hover:bg-white"
            >
              <GitHubIcon className="size-4" />
            </a>
          </div>
          <a
            href="https://websitelaunches.com/site/smartaiaoltions.com"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block max-w-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-primary"
          >
            <Image
              src="https://websitelaunches.com/badge/smartaiaoltions.com.svg?theme=light"
              alt="Smart AI Solutions established online December 2026 — public launch record on Website Launches"
              width={255}
              height={55}
              unoptimized
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-auto max-w-full"
            />
          </a>
        </div>

        <div className="text-center sm:text-left">
          <h4 className="mb-3 text-lg font-bold">Services</h4>
          <ul className="text-sm">
            {FOOTER_SERVICE_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center transition-colors hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="text-center sm:text-left">
          <h4 className="mb-3 text-lg font-bold">Company</h4>
          <ul className="text-sm">
            {FOOTER_COMPANY_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center transition-colors hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 text-center sm:text-left lg:col-span-1">
          <h4 className="mb-3 text-lg font-bold">Contact</h4>
          <ContactDetails variant="list" className="[overflow-wrap:anywhere]" />
        </div>
      </div>

      <div className="border-t border-[var(--slip-deep)] py-6 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} {AGENCY.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}
