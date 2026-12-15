import Link from "next/link";
import { SALES_DECISIONS } from "@/lib/admin/sellbird";

const CARDS = [
  {
    href: "/admin/sales/today",
    title: "Today",
    blurb: "Approvals, blockers, agent status for the Sellbird engine.",
  },
  {
    href: "/admin/sales/outbound",
    title: "Outbound",
    blurb: `Review drafts before anything leaves ${SALES_DECISIONS.mailbox}.`,
  },
  {
    href: "/admin/sales/inbound",
    title: "Inbound",
    blurb: "Replies and leads that came to you.",
  },
  {
    href: "/admin/sales/people",
    title: "People",
    blurb: "Prospects and company register.",
  },
  {
    href: "/admin/sales/calendar",
    title: "Calendar",
    blurb: "Waiting, scheduled, sent, and replies by day.",
  },
  {
    href: "/admin/sales/numbers",
    title: "Numbers",
    blurb: "Funnel and campaign totals.",
  },
  {
    href: "/admin/sales/setup",
    title: "Setup",
    blurb: "SMTP Hostinger fields and engine start/stop.",
  },
] as const;

export default function AdminHomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-[-0.03em]">Owner home</h2>
        <p className="mt-1 text-sm text-brand-muted">
          Tools for you only. Public visitors never see this area.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {CARDS.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-[var(--hairline)] bg-white p-5 transition hover:border-brand-primary/40"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">Sales</p>
            <h3 className="mt-1 text-lg font-semibold">{card.title}</h3>
            <p className="mt-1 text-sm text-brand-muted">{card.blurb}</p>
          </Link>
        ))}
      </div>

      <p className="text-xs text-brand-dim">
        Site look/feel reference:{" "}
        <a href={SALES_DECISIONS.site} className="text-brand-primary underline">
          {SALES_DECISIONS.site}
        </a>
        . Engine hosting remains local-only.
      </p>
    </div>
  );
}
