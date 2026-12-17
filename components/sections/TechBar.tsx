import { TECH_STACK } from "@/lib/constants";

/**
 * Continuous tech marquee. The track holds two identical copies and shifts by
 * -50%, so the loop is seamless; the duplicate is hidden from assistive tech.
 * Hovering pauses it, and reduced-motion stops it outright (globals.css).
 */
export default function TechBar() {
  return (
    <section className="relative bg-brand-bg-2 py-12 depth-stage">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,161,91,0.06),transparent_65%)]" aria-hidden="true" />
      <div className="container-site relative">
        <p className="mb-6 text-center">
          <span className="mono-label">Powered by the world&apos;s best AI tools</span>
        </p>
      </div>

      <div className="marquee-wrap marquee-mask relative overflow-hidden">
        <div className="marquee-track gap-3" style={{ ["--marquee-duration" as string]: "46s" }}>
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex shrink-0 gap-3 pr-3"
              aria-hidden={copy === 1 ? "true" : undefined}
            >
              {TECH_STACK.map((tool) => (
                <span
                  key={tool}
                  className="flex shrink-0 items-center gap-2 rounded-full bg-brand-primary px-4 py-2 font-mono text-xs font-medium text-white shadow-sm shadow-brand-primary/20"
                >
                  <span className="size-1.5 rounded-full bg-white/80" aria-hidden="true" />
                  {tool}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
