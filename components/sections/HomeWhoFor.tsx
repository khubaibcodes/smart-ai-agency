import { HOME_SHORT } from "@/lib/constants/saraDemo";

export default function HomeWhoFor() {
  return (
    <section className="border-y border-border bg-brand-bg-2 py-14 md:py-16">
      <div className="container-site">
        <p className="text-center mono-label">Who it’s for</p>
        <ul className="mx-auto mt-8 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_SHORT.whoFor.map((item) => (
            <li
              key={item.label}
              className="rounded-2xl border border-[var(--hairline)] bg-brand-card/50 px-4 py-4 text-center"
            >
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="mt-1 text-xs text-brand-dim">{item.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
