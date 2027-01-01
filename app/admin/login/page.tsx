import { redirect } from "next/navigation";
import { configured, getAdmin } from "../../../lib/admin";
import { AdminLoginForm } from "../../../components/admin-login-form";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reset?: string }>;
}) {
  const user = await getAdmin();
  if (user) redirect("/admin");

  const query = await searchParams;
  return (
    <AdminLoginForm
      configured={configured}
      error={query.error}
      resetSent={query.reset === "sent"}
    />
  );
}
