import { Star, ChevronDown } from "lucide-react";
import { clientReviews, sampleReviews } from "@/lib/constants/clientReviews";
import "./reviews.css";

const colors = ["#2459d9", "#00756d", "#7645c9", "#ae4057", "#21638e"];
export default function ClientReviews() {
  const preview =
    process.env.NODE_ENV === "development" && clientReviews.length === 0;
  const reviews = (preview ? sampleReviews : clientReviews).filter(
    ({ company, quote, source }) =>
      company.trim() &&
      quote.trim() &&
      (!source || source.startsWith("https://")),
  );
  if (!reviews.length) return null;

  const cards = reviews.map(({ company, quote, source, attribution }, i) => {
    const initials = company
      .split(" ")
      .filter((word) => word !== "&")
      .slice(0, 2)
      .map((word) => word[0])
      .join("");
    return (
      <figure key={company} className="review-print">
        <figcaption>
          <span
            className="review-initials"
            aria-hidden="true"
            style={{ backgroundColor: colors[i % colors.length] }}
          >
            {initials}
          </span>
          <div>
            <strong>{company}</strong>
            <p>{attribution}</p>
          </div>
        </figcaption>
        {preview && (
          <div className="review-rating">
            <span role="img" aria-label="Illustrative five out of five stars">
              {Array.from({ length: 5 }, (_, n) => (
                <Star
                  key={n}
                  size={19}
                  aria-hidden="true"
                  fill="#ffba20"
                  stroke="#e89408"
                  strokeWidth={1.25}
                />
              ))}
            </span>
          </div>
        )}
        <blockquote>{quote}</blockquote>
        {source && (
          <a
            className="inline-flex min-h-11 items-center font-semibold text-brand-primary underline underline-offset-4"
            href={source}
          >
            Read original review
          </a>
        )}
      </figure>
    );
  });
  return (
    <section id="reviews" aria-labelledby="reviews-title">
      <div className="container-site">
        <h2 id="reviews-title">
          {preview ? "Fictional review preview" : "What Our Clients Say"}
        </h2>
        <div className="review-wall">{cards.slice(0, 3)}</div>
        {cards.length > 3 && (
          <details className="group">
            <summary>
              <span className="group-open:hidden">
                Read all {cards.length} reviews
              </span>
              <span className="hidden group-open:inline">
                Show fewer reviews
              </span>
              <ChevronDown size={18} className="group-open:rotate-180" />
            </summary>
            <div className="review-wall">{cards.slice(3)}</div>
          </details>
        )}
      </div>
    </section>
  );
}
