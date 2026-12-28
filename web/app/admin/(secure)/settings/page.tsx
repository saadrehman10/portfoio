import { AdminSettingsForm } from "@/components/admin/AdminSettingsForm";
import { readAdminUsername } from "@/lib/admin-auth";

export const instant = false;
export const metadata = { title: "Settings | Admin" };

export default async function AdminSettingsPage() {
  return <AdminSettingsForm username={await readAdminUsername()} />;
}
