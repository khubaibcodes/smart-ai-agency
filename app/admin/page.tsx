import Link from "next/link";
import { SALES_DECISIONS } from "@/lib/admin/sellbird";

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
        <Link
          href="/admin/sales/today"
          className="rounded-xl border border-[var(--hairline)] bg-white p-5 transition hover:border-brand-primary/40"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">Sales</p>
          <h3 className="mt-1 text-lg font-semibold">Today</h3>
          <p className="mt-1 text-sm text-brand-muted">
            Approvals, blockers, agent status for the Sellbird engine.
          </p>
        </Link>
        <Link
          href="/admin/sales/outbound"
          className="rounded-xl border border-[var(--hairline)] bg-white p-5 transition hover:border-brand-primary/40"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">Sales</p>
          <h3 className="mt-1 text-lg font-semibold">Outbound</h3>
          <p className="mt-1 text-sm text-brand-muted">
            Review drafts before anything leaves {SALES_DECISIONS.mailbox}.
          </p>
        </Link>
        <Link
          href="/admin/sales/setup"
          className="rounded-xl border border-[var(--hairline)] bg-white p-5 transition hover:border-brand-primary/40"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">Sales</p>
          <h3 className="mt-1 text-lg font-semibold">Setup</h3>
          <p className="mt-1 text-sm text-brand-muted">
            SMTP Hostinger fields — passwords stay in local Sellbird `.env`.
          </p>
        </Link>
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
