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
      "relative rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
      isActive
        ? "bg-brand-primary text-white shadow-sm shadow-brand-primary/25"
        : "text-brand-muted hover:bg-muted hover:text-[var(--brand-text)]",
    );
  };

  const mobileLinkClass = (href: string) => {
    const isActive = resolveActiveNavLink(href, pathname, activeSection);
    return cn(
      "w-full max-w-sm rounded-full px-4 py-3 text-center text-sm font-semibold transition-colors",
      isActive
        ? "bg-brand-primary text-white shadow-sm shadow-brand-primary/25"
        : "text-brand-muted hover:bg-muted hover:text-[var(--brand-text)]",
    );
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "bg-brand-bg shadow-[0_10px_30px_-24px_rgba(18,32,56,0.45)]"
          : "bg-brand-bg",
      )}
    >
      <div className="container-site grid h-[var(--navbar-h)] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="min-w-0 justify-self-start">
          <BrandLogo size="sm" />
        </div>

        <nav className="hidden items-center justify-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={navLinkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center justify-self-end lg:flex">
          <Button asChild size="sm" className="min-w-[8.5rem]">
            <Link href="/contact">Get Started</Link>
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
        <div className="bg-brand-bg shadow-[0_16px_30px_-24px_rgba(18,32,56,0.4)] lg:hidden">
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
            <Button asChild className="mt-2 w-full max-w-sm">
              <Link href="/contact">Get Started</Link>
            </Button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
