import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import ServiceForm from "@/components/admin/ServiceForm";
import { createClient } from "@/lib/supabase/server";

export default async function NewServicePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email !== "darekarwardhan@gmail.com") {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminMobileNav />

        <header className="border-b border-slate-200 bg-white px-6 py-5 md:px-10">
          <p className="text-xs font-bold tracking-[0.2em] text-orange-600">
            SANDEEP ENTERPRISES
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Add New Service
          </h1>
        </header>

        <main className="p-5 md:p-10">
          <ServiceForm />
        </main>
      </div>
    </div>
  );
}