import { redirect } from "next/navigation";
import { getAdmin } from "../../lib/admin";
import { loadAdminDashboardData } from "../../lib/admin-data";
import { AdminDashboard } from "../../components/admin-dashboard";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getAdmin();
  if (!user) redirect("/admin/login");

  const data = await loadAdminDashboardData();
  return <AdminDashboard adminEmail={user.email} data={data} />;
}
