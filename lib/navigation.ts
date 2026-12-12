import type { HomeScrollSection } from "@/lib/constants/agency";

function sectionFromHref(href: string): HomeScrollSection | null {
  if (href === "/") return "home";
  if (href.startsWith("/#")) {
    const id = href.slice(2);
    if (
      id === "home" ||
      id === "demo" ||
      id === "services" ||
      id === "about" ||
      id === "contact"
    ) {
      return id;
    }
  }
  if (href === "/contact") return "contact";
  return null;
}

export function resolveActiveNavLink(
  href: string,
  pathname: string,
  activeSection: HomeScrollSection,
): boolean {
  if (pathname === "/") {
    const section = sectionFromHref(href);
    return section ? activeSection === section : false;
  }

  if (href === "/" || href.startsWith("/#")) {
    return false;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
