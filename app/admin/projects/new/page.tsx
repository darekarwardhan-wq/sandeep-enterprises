import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import ProjectForm from "@/components/admin/ProjectForm";

export default async function NewProjectPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email?.toLowerCase() !== "darekarwardhan@gmail.com") {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminMobileNav />

        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-500">
                Sandeep Enterprises
              </p>

              <h1 className="mt-0.5 text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                Create Project
              </h1>
            </div>
          </div>
        </header>

        <section className="w-full px-5 py-8 sm:px-8 sm:py-10 lg:px-10 xl:px-12">
          <Link
  href="/admin/projects"
  className="mb-8 inline-flex items-center gap-2.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all duration-200 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-orange-400 focus:ring-offset-2"
>
  <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
  Back to Manage Projects
</Link>

          <div className="mb-7">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />

              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-500">
                Portfolio Management
              </p>
            </div>

            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
              Add a New Project
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Enter the project details and upload its photographs. You can
              manage the project and its photos later from the Edit Project
              page.
            </p>
          </div>

          <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5 sm:px-8">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                <Plus className="h-5 w-5" strokeWidth={2.5} />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-500">
                  New Project
                </p>

                <h3 className="mt-0.5 text-lg font-bold text-slate-950">
                  Project Information
                </h3>
              </div>
            </div>

            <div className="p-5 sm:p-8 lg:p-10">
  <ProjectForm />
</div>
          </div>
        </section>
      </div>
    </main>
  );
}