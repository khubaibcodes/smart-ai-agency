import Image from "next/image";
import { PRODUCT_VISUALS } from "@/lib/constants/productVisuals";
import { cn } from "@/lib/utils";

/**
 * Side-by-side product mockups — shows what Sara / the stack looks like in practice.
 */
export default function HomeProductShowcase({ className }: { className?: string }) {
  const [hero, sideA, sideB, ...rest] = PRODUCT_VISUALS;

  return (
    <section className={cn("py-14 md:py-20", className)} aria-labelledby="product-showcase-heading">
      <div className="container-site">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mono-label">What it looks like</p>
          <h2
            id="product-showcase-heading"
            className="mt-3 text-2xl font-bold tracking-[-0.03em] md:text-3xl"
          >
            Sara on the call. Systems behind her.
          </h2>
          <p className="mt-3 text-sm text-muted-foreground md:text-base">
            Voice, messaging, knowledge, and ops — the same stack businesses run after hours.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-12 lg:gap-5">
          {/* Main visual */}
          <figure className="panel depth-card group relative overflow-hidden lg:col-span-7">
            <div className="relative aspect-[16/10] w-full">
              <Image
                src={hero.src}
                alt={hero.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                priority={false}
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0F14]/85 via-transparent to-transparent"
                aria-hidden="true"
              />
            </div>
            <figcaption className="absolute bottom-0 left-0 right-0 p-4 md:p-5">
              <p className="mono-label text-brand-primary">{hero.label}</p>
              <p className="mt-1 text-sm font-medium text-[var(--brand-text)]">{hero.caption}</p>
            </figcaption>
          </figure>

          {/* Side stack */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {[sideA, sideB].map((item) => (
              <figure
                key={item.id}
                className="panel depth-card group relative flex-1 overflow-hidden"
              >
                <div className="relative aspect-[16/10] w-full lg:aspect-auto lg:min-h-[160px] lg:flex-1 lg:h-full">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0F14]/8 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                </div>
                <figcaption className="absolute bottom-0 left-0 right-0 p-3.5">
                  <p className="mono-label text-brand-primary">{item.label}</p>
                  <p className="mt-0.5 text-xs font-medium text-[var(--brand-text)]">{item.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Extra strip on md+ */}
        <div className="mt-4 hidden gap-4 md:grid md:grid-cols-2">
          {rest.map((item) => (
            <figure key={item.id} className="panel depth-card group relative overflow-hidden">
              <div className="relative aspect-[21/9] w-full">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0F14]/75 via-transparent to-transparent"
                  aria-hidden="true"
                />
              </div>
              <figcaption className="absolute bottom-0 left-0 right-0 p-3.5">
                <p className="mono-label text-brand-primary">{item.label}</p>
                <p className="mt-0.5 text-xs font-medium text-[var(--brand-text)]">{item.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
