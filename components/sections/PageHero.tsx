import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import "./studio.css";

export default function PageHero({
  badge,
  title,
  description,
  art = "orb",
  action,
  points,
}: {
  badge?: React.ReactNode;
  title: React.ReactNode;
  description?: string;
  art?: string;
  action?: [string, string];
  /** Up to three short lines that say what the visitor gets. */
  points?: readonly string[];
}) {
  const portrait = ["salon", "hvac", "gym"].includes(art);
  return (
    <section className="studio-hero">
      <div className="container-site">
        <div>
          {badge}
          <h1>{title}</h1>
          <p>{description}</p>
          {points?.length ? (
            <ul className="studio-points">
              {points.map((point) => (
                <li key={point}>
                  <Check aria-hidden="true" strokeWidth={3} />
                  {point}
                </li>
              ))}
            </ul>
          ) : null}
          {action && (
            <Link className="studio-button" href={action[0]}>
              {action[1]} <ArrowRight size={18} />
            </Link>
          )}
        </div>
        <div className={portrait ? "studio-portrait" : "studio-art"}>
          <Image
            priority
            unoptimized
            width={560}
            height={560}
            alt=""
            src={"/sara/" + art + ".webp"}
          />
          {portrait && (
            <Image
              unoptimized
              src="/sara/phone.webp"
              alt=""
              width={100}
              height={100}
            />
          )}
        </div>
      </div>
    </section>
  );
}
