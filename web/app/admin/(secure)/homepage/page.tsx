import { HomepageAdmin } from "@/components/admin/PortfolioAdmin";
import { readPortfolio } from "@/lib/portfolio";

export const instant = false;
export const metadata = { title: "Homepage | Admin" };

export default async function AdminHomepagePage() {
  const store = await readPortfolio();
  return <HomepageAdmin initial={store} />;
}
