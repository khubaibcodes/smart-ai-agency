"use client";
import Link from "next/link";
import { useEffect } from "react";
import { ServiceIcon } from "@/components/ui/service-icon";
import { SERVICES } from "@/lib/constants/services";

export default function ServiceDirectory() {
  useEffect(() => {
    function reveal() {
      const target = document.getElementById(location.hash.slice(1));
      if (!target?.closest("#services")) return;
      if (target instanceof HTMLDetailsElement) {
        target.open = true;
        target.scrollIntoView({ block: "start" });
      }
    }
    function click(e: MouseEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest('a[href*="/services#"]')
      )
        setTimeout(reveal, 50);
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    document.addEventListener("click", click);
    return () => {
      window.removeEventListener("hashchange", reveal);
      document.removeEventListener("click", click);
    };
  }, []);
  return (
    <section id="services" className="container-site scroll-mt-28 py-10">
      <h2 className="mb-6 text-3xl font-bold">
        More ways to automate your work
      </h2>
      <div className="grid items-start gap-3 md:grid-cols-2">
        {SERVICES.filter((s) => !["voice", "whatsapp"].includes(s.id)).map(
          (s) => (
            <details
              key={s.id}
              id={s.id}
              className="group scroll-mt-28 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm open:shadow-lg"
            >
              <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold">
                <ServiceIcon
                  name={s.icon}
                  className="size-6 shrink-0 text-blue-700"
                />
                {s.title}
                <span
                  aria-hidden
                  className="ml-auto text-xl text-blue-700 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-4">{s.short}</p>
              <ul className="my-4 list-disc space-y-1 pl-5 text-sm">
                {s.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <Link href="/contact#book" className="font-semibold text-blue-700">
                Discuss this service ↗
              </Link>
            </details>
          ),
        )}
      </div>
    </section>
  );
}
