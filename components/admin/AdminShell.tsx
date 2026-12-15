"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SALES_DECISIONS } from "@/lib/admin/sellbird";

const NAV = [
  { href: "/admin", label: "Home", exact: true },
  { href: "/admin/sales/today", label: "Today" },
  { href: "/admin/sales/outbound", label: "Outbound" },
  { href: "/admin/sales/inbound", label: "Inbound" },
  { href: "/admin/sales/people", label: "People" },
  { href: "/admin/sales/calendar", label: "Calendar" },
  { href: "/admin/sales/numbers", label: "Numbers" },
  { href: "/admin/sales/setup", label: "Setup" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return <>{children}</>;
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--elev-0)] text-[var(--brand-text)]">
      <header className="border-b border-[var(--hairline)] bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-primary">
              Owner panel
            </p>
            <h1 className="text-lg font-bold tracking-[-0.03em]">{SALES_DECISIONS.brand}</h1>
            <p className="text-xs text-brand-muted">
              Internal only · not on the public site · sales powered by Sellbird
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-[var(--hairline)] px-3 py-1.5 text-sm font-medium text-brand-muted hover:bg-muted"
          >
            Sign out
          </button>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3">
          {NAV.map((item) => {
            const on = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  on
                    ? "rounded-lg bg-brand-primary/10 px-3 py-1.5 text-sm font-semibold text-brand-primary"
                    : "rounded-lg px-3 py-1.5 text-sm font-medium text-brand-muted hover:bg-muted"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
