"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import BrandLogo from "@/components/ui/brand-logo";
import { NAV_LINKS } from "@/lib/constants";
import { resolveActiveNavLink } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useScrolled } from "@/hooks/useScrolled";
import { useScrollSpy } from "@/hooks/useScrollSpy";

export default function Navbar() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const activeSection = useScrollSpy(pathname === "/");

  useBodyScrollLock(open);

  const navLinkClass = (href: string) => {
    const isActive = resolveActiveNavLink(href, pathname, activeSection);
    return cn(
      "inline-flex h-11 items-center border-b-[3px] px-1 pt-[3px] text-[0.95rem] font-semibold transition-colors",
      isActive
        ? "border-brand-primary text-brand-primary"
        : "border-transparent text-[var(--home-ink)] hover:border-[var(--slip-deep)]",
    );
  };

  const mobileLinkClass = (href: string) => {
    const isActive = resolveActiveNavLink(href, pathname, activeSection);
    return cn(
      "flex min-h-12 w-full items-center border-l-4 px-4 text-lg font-semibold transition-colors",
      isActive
        ? "border-brand-primary text-brand-primary"
        : "border-transparent text-[var(--home-ink)] hover:border-[var(--slip-deep)]",
    );
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "border-b-2 border-[var(--home-ink)] bg-white"
          : "border-b-2 border-transparent bg-white",
      )}
    >
      <div className="container-site grid h-[var(--navbar-h)] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="min-w-0 justify-self-start">
          <BrandLogo size="sm" />
        </div>

        <nav className="hidden items-center justify-center gap-6 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={navLinkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center justify-self-end lg:flex">
          <Button asChild className="h-11">
            <Link href="/contact#book">Book a free call</Link>
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-lg border border-border lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border bg-white lg:hidden">
          <nav className="container-site flex flex-col items-center gap-1 py-4" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={mobileLinkClass(link.href)}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Button asChild size="lg" className="mt-3 w-full">
              <Link href="/contact#book" onClick={() => setOpen(false)}>
                Book a free call
              </Link>
            </Button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
