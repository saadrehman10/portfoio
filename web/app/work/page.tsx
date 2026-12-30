import { WorkGallery } from "@/components/WorkGallery";
import { projectClientCredit } from "@/lib/project-client-details";
import { getPublishedProjects, getWorkPageLayout } from "@/lib/published-projects";
import { readPortfolio } from "@/lib/portfolio";
import { buildDefaultWorkPage } from "@/lib/cms/work-page-defaults";

export const instant = false;
export const dynamic = "force-static";

export const metadata = { title: "Work | Saad" };

export default async function WorkPage() {
  const [projects, layout, catalog] = await Promise.all([
    getPublishedProjects(),
    getWorkPageLayout(),
    readPortfolio(),
  ]);

  const clientCredits: Record<string, string> = {};
  for (const project of projects) {
    const credit = projectClientCredit(project.slug);
    if (credit) clientCredits[project.slug] = credit;
  }

  const defaults = buildDefaultWorkPage();
  const workPage = {
    ...defaults,
    eyebrow: catalog.work.eyebrow,
    headline: catalog.work.headline,
    introduction: catalog.work.introduction,
    groupIntros: Object.fromEntries(catalog.categories.map((category) => [category.id, category.description])),
    categoryMeta: Object.fromEntries(
      catalog.categories.map((category) => [
        category.id,
        { description: category.description, leadProjectSlug: "" },
      ]),
    ),
    projectOrder: Object.fromEntries(
      catalog.categories.map((category) => [
        category.id,
        catalog.projects
          .filter((project) => project.categoryId === category.id)
          .sort((a, b) => a.order - b.order)
          .map((project) => project.slug),
      ]),
    ),
  };

  return (
    <main>
      <WorkGallery
        projects={projects}
        layout={layout}
        workPage={workPage}
        clientCredits={clientCredits}
      />
    </main>
  );
}
