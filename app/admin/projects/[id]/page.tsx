import { notFound, redirect } from "next/navigation";
import { ArrowLeft, FolderEdit } from "lucide-react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import ProjectEditForm from "@/components/admin/ProjectEditForm";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProjectPage({ params }: PageProps) {
  const { id } = await params;
  const projectId = Number(id);

  if (!Number.isInteger(projectId) || projectId <= 0) {
    notFound();
  }

  const supabase = await createClient();

  // Verify administrator authentication
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  // Verify authorized administrator
  if (user.email !== "darekarwardhan@gmail.com") {
    redirect("/admin/login");
  }

  // Fetch project information
  const { data: project, error } = await supabase
    .from("projects")
    .select("id, title, category, location, year, description")
    .eq("id", projectId)
    .single();

  if (error || !project) {
    notFound();
  }

  // Fetch existing project photographs
  const { data: projectImages, error: imagesError } = await supabase
    .from("project_images")
    .select("id, storage_path")
    .eq("project_id", projectId)
    .order("id", { ascending: true });

  if (imagesError) {
    console.error("Project images fetch error:", imagesError);
  }

  const images = (projectImages ?? []).map((image) => {
    const { data } = supabase.storage
      .from("project-images")
      .getPublicUrl(image.storage_path);

    return {
      id: image.id,
      storage_path: image.storage_path,
      url: data.publicUrl,
    };
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminMobileNav />

        {/* Top Header */}
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex w-full items-center justify-between px-5 py-3.5 sm:px-8 lg:px-10 xl:px-12">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-500">
                Sandeep Enterprises
              </p>

              <h1 className="mt-0.5 text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                Edit Project
              </h1>
            </div>

            <div className="hidden items-center gap-3 sm:flex">
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Administrator
                </p>

                <p className="mt-0.5 text-sm font-semibold text-slate-800">
                  {user.email}
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                {user.email?.charAt(0).toUpperCase() || "A"}
              </div>
            </div>
          </div>
        </header>

        {/* Full Width Main Content */}
        <section className="w-full px-5 py-5 sm:px-8 sm:py-6 lg:px-10 xl:px-12">
          {/* Back Button */}
          <Link
            href="/admin/projects"
            className="mb-5 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Project Management
          </Link>

          {/* Page Heading */}
          <div className="mb-5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />

              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-500">
                Portfolio Management
              </p>
            </div>

            <h2 className="mt-1.5 flex items-center gap-2.5 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
              <FolderEdit className="h-7 w-7 text-orange-500" />
              Edit Existing Project
            </h2>

            <p className="mt-1.5 text-sm text-slate-500">
              Update project information and photographs in one place.
            </p>
          </div>

          {/* Project Edit Card - Full Available Width */}
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-7">
            {/* Project Details Header */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Project ID: {project.id}
                </p>

                <h3 className="mt-1 text-lg font-black text-slate-950 sm:text-xl">
                  {project.title}
                </h3>
              </div>

              <span className="rounded-full bg-orange-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-orange-600">
                Edit Mode
              </span>
            </div>

            {/* Edit Form */}
            <ProjectEditForm
              project={project}
              images={images}
            />
          </div>
        </section>
      </div>
    </main>
  );
}