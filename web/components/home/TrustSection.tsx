"use client";

import Link from "next/link";
import type { PortfolioReview } from "@/lib/portfolio-reviews";
import { ReviewCarousel } from "./ReviewCarousel";

export function TrustSection({
  reviews,
  eyebrow = "Commercial Track Record / 04",
  title = "Agency-delivered builds. End-to-end technical execution.",
  description = "From first concept to final delivery, I focus on clear communication, thoughtful execution, and results clients feel confident sharing.",
  support =
    "Client feedback from commercial contracts managed via my partner agency—where my partner led sales/client operations and I served as Lead Technical Developer.",
}: {
  reviews: PortfolioReview[];
  eyebrow?: string;
  title?: string;
  description?: string;
  support?: string;
}) {
  if (!reviews.length) return null;

  return (
    <section className="home-section home-trust cream" id="client-trust" aria-labelledby="trust-title">
      <div className="home-wrap home-section-intro">
        <p className="home-eyebrow">{eyebrow}</p>
        <h2 id="trust-title" className="manifesto home-section-title">
          {title}
        </h2>
        <p className="home-section-sub">{description}</p>
        <p className="home-section-sub home-trust-support">{support}</p>
      </div>

      <div className="home-wrap-wide home-trust-carousel-wrap">
        <ReviewCarousel reviews={reviews} />
      </div>

      <div className="home-wrap home-trust-footer">
        <p className="home-trust-disclaimer">
          Transparency Note: These reviews were recorded on my partner agency&apos;s Upwork account,
          which handled client acquisition and account management. I served as the Lead Technical
          Developer responsible for architecting and building the technical deliverables shown. Source
          code remains under client NDA.
        </p>
        <p style={{ marginTop: 18 }}>
          <Link className="pill" href="/reviews">
            Browse all client feedback
          </Link>
        </p>
      </div>
    </section>
  );
}
