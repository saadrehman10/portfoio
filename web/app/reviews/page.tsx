import Link from "next/link";
import { formatRating, getPublicWrittenReviews, REVIEW_ATTRIBUTION } from "@/lib/portfolio-reviews";
import { readSiteConfig } from "@/lib/site-config";

export const instant = false;
export const dynamic = "force-static";

export const metadata = {
  title: "Client Feedback | Saad ur Rehman",
  description:
    "Client feedback from partner-agency commercial contracts, executed by Saad as Lead Technical Developer.",
};

export default async function ReviewsPage() {
  const config = await readSiteConfig();
  const reviews = getPublicWrittenReviews(config.reviews.hiddenIds).filter(
    (review) => review.id !== "r25",
  );

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">client feedback</p>
          <h1>trusted on real builds.</h1>
          <p>
            Production feedback from commercial 3D, WebAR, and Unity/Unreal builds delivered as Lead
            Technical Developer via studio and agency partnerships. Quotes are transcribed from studio
            records; rating-only contracts are omitted here.
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 10 }}>
        <div className="wrap">
          <div className="reviews-index">
            {reviews.map((review) => (
              <article key={review.id} className="reviews-index-card">
                <p className="review-stars" aria-label={`Rated ${formatRating(review.rating)}`}>
                  <span aria-hidden>
                    {"★".repeat(review.rating >= 4.95 ? 5 : Math.round(review.rating))}
                  </span>
                  <span className="review-stars-score">{formatRating(review.rating)}</span>
                </p>
                <blockquote>
                  <p>&ldquo;{review.quote}&rdquo;</p>
                </blockquote>
                <p className="reviews-index-contract">{review.contractTitle}</p>
                {review.role ? <p className="project-role-badge review-role">{review.role}</p> : null}
                <p className="meta">
                  {REVIEW_ATTRIBUTION}
                  {review.dates ? ` · ${review.dates}` : ""}
                </p>
                <p className="meta">{review.discipline}</p>
                {review.projectSlug ? (
                  <p style={{ marginTop: 14 }}>
                    <Link href={`/work/${review.projectSlug}`}>View related project</Link>
                  </p>
                ) : (
                  <p className="meta" style={{ marginTop: 14 }}>
                    Portfolio media for this contract is not published yet.
                  </p>
                )}
              </article>
            ))}
          </div>
          <p className="home-trust-disclaimer" style={{ marginTop: 36 }}>
            Transparency Note: These reviews were recorded on my partner agency&apos;s Upwork account,
            which handled client acquisition and account management. I served as the Lead Technical
            Developer responsible for architecting and building the technical deliverables shown.
            Source code remains under client NDA.
          </p>
          <p style={{ marginTop: 36 }}>
            <Link className="pill" href="/#client-trust">
              Back to homepage trust section
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
