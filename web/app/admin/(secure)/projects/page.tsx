import { ProjectAdmin } from "@/components/admin/PortfolioAdmin";
import { readPortfolio } from "@/lib/portfolio";

export const instant = false;
export const metadata = { title: "Projects | Admin" };

export default async function AdminProjectsPage() {
  const store = await readPortfolio();
  return <ProjectAdmin initial={store} />;
}
