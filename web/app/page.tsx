import type { Metadata } from "next";
import { HomeExperience } from "@/components/home/HomeExperience";
import { getHomepageReviews } from "@/lib/portfolio-reviews";
import { getPublishedProjects } from "@/lib/published-projects";
import { readPortfolio } from "@/lib/portfolio";
import { readSiteConfig } from "@/lib/site-config";
import "./home-experience.css";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const catalog = await readPortfolio();
  return {
    title: "Saad ur Rehman | Unity · Unreal · AI / ML · XR",
    description: catalog.home.description,
  };
}

export default async function HomePage() {
  const [projects, catalog, config] = await Promise.all([
    getPublishedProjects(),
    readPortfolio(),
    readSiteConfig(),
  ]);
  const reviews = getHomepageReviews(config.homepage.trust.reviewIds, config.reviews.hiddenIds);
  const bySlug = new Map(projects.map((project) => [project.slug, project]));

  const featuredProjects = catalog.home.featuredSlugs
    .map((slug) => bySlug.get(slug))
    .filter((project): project is NonNullable<typeof project> => Boolean(project))
    .map((project) => ({
      slug: project.slug,
      enabled: true,
      clientLabel: project.categoryLabel || project.category,
      headline: project.title,
      body: project.summary || project.description || "",
      cta: "Explore Project",
      mediaSrc: project.cover,
    }));

  const homepage = {
    ...config.homepage,
    hero: {
      ...config.homepage.hero,
      eyebrow: catalog.home.eyebrow,
      headline: catalog.home.headline,
      description: catalog.home.description,
      mediaSrc: catalog.home.heroMedia || config.homepage.hero.mediaSrc,
    },
    featuredProjects,
  };

  return (
    <main>
      <HomeExperience projects={projects} homepage={homepage} reviews={reviews} />
    </main>
  );
}
