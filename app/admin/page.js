import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { hasAdminSession } from "@/lib/admin-session";

export const metadata = {
  title: "Case Admin | CaseMind",
  description: "Manage CaseMind investigation cases.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authorized = await hasAdminSession();

  return (
    <main className="bg-stripes flex-1 px-5 py-14 md:px-8">
      <div className="mx-auto max-w-7xl">
        {authorized ? <AdminDashboard /> : <AdminLoginForm />}
      </div>
    </main>
  );
}
