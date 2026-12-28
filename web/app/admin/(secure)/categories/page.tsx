import { CategoryAdmin } from "@/components/admin/PortfolioAdmin";
import { readPortfolio } from "@/lib/portfolio";

export const instant = false;
export const metadata = { title: "Categories | Admin" };

export default async function AdminCategoriesPage() {
  const store = await readPortfolio();
  return <CategoryAdmin initial={store} />;
}
