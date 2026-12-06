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
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {authorized ? <AdminDashboard /> : <AdminLoginForm />}
      </div>
    </main>
  );
}
