import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "./studio.css";

export default function PageHero({
  badge,
  title,
  description,
  art = "orb",
  action,
}: {
  badge?: React.ReactNode;
  title: React.ReactNode;
  description?: string;
  art?: string;
  action?: [string, string];
}) {
  const portrait = ["salon", "hvac", "dental"].includes(art);
  return (
    <section className="studio-hero">
      <div className="container-site">
        <div>
          {badge}
          <h1>{title}</h1>
          <p>{description}</p>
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
