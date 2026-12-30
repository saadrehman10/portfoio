import Link from "next/link";
import { notFound } from "next/navigation";
import { RelatedProjects } from "@/components/CaseStudySections";
import { ProjectDetailView } from "@/components/ProjectDetailView";
import { categoryLabel } from "@/lib/content";
import { getPublishedProject, getPublishedProjects } from "@/lib/published-projects";
import { projectsByCategoryList } from "@/lib/project-ordering";
import { readPortfolio } from "@/lib/portfolio";

export const instant = false;
export const dynamic = "force-static";

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  return { title: project ? `${project.title} | Saad` : "Work" };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, allProjects, catalog] = await Promise.all([
    getPublishedProject(slug),
    getPublishedProjects(),
    readPortfolio(),
  ]);
  if (!project) notFound();

  const sectionLabel = project.categoryLabel || categoryLabel(project.category);
  const related = projectsByCategoryList(
    allProjects,
    project.category,
    catalog.projects
      .filter((item) => item.categoryId === project.category)
      .sort((a, b) => a.order - b.order)
      .map((item) => item.slug),
  );
  const description = project.description?.trim() || project.summary;

  return (
    <main>
      <section className="section cream case-study-top">
        <div className="wrap wrap-wide">
          <nav className="case-study-breadcrumb" aria-label="Breadcrumb">
            <Link href="/work">Work</Link>
            <span aria-hidden>/</span>
            <Link href={`/work#${project.category}`}>{sectionLabel}</Link>
            <span aria-hidden>/</span>
            <span>{project.title}</span>
          </nav>
        </div>

        <ProjectDetailView
          project={project}
          sidebar={
            <div className="project-copy">
              <p className="kicker">{sectionLabel}</p>
              <h1 style={{ fontSize: "clamp(36px, 5.5vw, 64px)", marginTop: 12 }}>{project.title}</h1>
              <p style={{ marginTop: 16 }}>{project.summary}</p>
              {project.role ? <p className="meta">MY ROLE · {project.role}</p> : null}
              {project.year ? <p className="meta">{project.year}</p> : null}
              {project.links?.length ? (
                <div className="hero-actions" style={{ justifyContent: "flex-start", marginTop: 16 }}>
                  {project.links.map((link) => (
                    <a
                      key={`${link.label}-${link.href}`}
                      className="pill"
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              ) : null}
              <div className="hero-actions" style={{ justifyContent: "flex-start" }}>
                <Link className="pill solid" href="/contact">
                  Contact me
                </Link>
                <Link className="pill" href={`/work#${project.category}`}>
                  Back to {sectionLabel}
                </Link>
              </div>
            </div>
          }
          galleryLabel="A CLOSER LOOK"
        />
      </section>

      {description ? (
        <section className="section paper">
          <div className="wrap wrap-wide case-study-story">
            <p className="kicker">ABOUT THIS PROJECT</p>
            <p className="case-study-overview">{description}</p>
          </div>
        </section>
      ) : null}

      <RelatedProjects current={project} related={related} />

      <section className="section paper">
        <div className="wrap" style={{ textAlign: "center" }}>
          <h2 className="manifesto" style={{ fontSize: "clamp(28px, 4vw, 42px)" }}>
            Building something in this stack?
          </h2>
          <p style={{ maxWidth: 520, margin: "12px auto 24px" }}>
            Share the brief and we can scope the next milestone.
          </p>
          <Link className="pill solid" href="/contact">
            Contact me
          </Link>
        </div>
      </section>
    </main>
  );
}
