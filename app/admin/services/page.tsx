import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Wrench,
  CheckCircle2,
  EyeOff,
  Pencil,
  ImageIcon,
} from "lucide-react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminMobileNav from "@/components/admin/AdminMobileNav";

export default async function ManageServicesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (
    !user ||
    user.email?.toLowerCase() !== "darekarwardhan@gmail.com"
  ) {
    redirect("/admin/login");
  }

  const { data: services, error } = await supabase
    .from("services")
    .select(
      "id, title, slug, description, image_path, work_details, display_order, is_active, created_at"
    )
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Services fetch error:", error);
    throw new Error("Unable to load services.");
  }

  const allServices = services ?? [];

  const activeCount = allServices.filter(
    (service) => service.is_active
  ).length;

  const inactiveCount = allServices.length - activeCount;

  const servicesWithImages = allServices.map((service) => {
    const { data } = supabase.storage
      .from("service-images")
      .getPublicUrl(service.image_path);

    return {
      ...service,
      imageUrl: data.publicUrl,
    };
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminMobileNav />

        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-500">
                Sandeep Enterprises
              </p>

              <h1 className="mt-1 text-xl font-bold text-slate-950">
                Manage Services
              </h1>
            </div>

            <Link
              href="/admin/services/new"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Service</span>
              <span className="sm:hidden">Add</span>
            </Link>
          </div>
        </header>

        <section className="px-5 py-8 sm:px-8 lg:px-10">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500">
              Business Management
            </p>

            <h2 className="mt-2 text-3xl font-black text-slate-950">
              Services Overview
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Manage the services displayed on your public website.
            </p>
          </div>

          {/* Statistics */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Services"
              value={allServices.length}
              icon={<Wrench className="h-5 w-5" />}
            />

            <StatCard
              title="Active Services"
              value={activeCount}
              icon={<CheckCircle2 className="h-5 w-5" />}
            />

            <StatCard
              title="Inactive Services"
              value={inactiveCount}
              icon={<EyeOff className="h-5 w-5" />}
            />
          </div>

          {/* Service listing */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
              <div>
                <h3 className="text-lg font-bold text-slate-950">
                  All Services
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Manage your business service information.
                </p>
              </div>

              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                {allServices.length} Services
              </span>
            </div>

            {servicesWithImages.length === 0 ? (
              <div className="px-6 py-20 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                  <ImageIcon className="h-7 w-7" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  No services added yet
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Start by adding your first business service.
                </p>

                <Link
                  href="/admin/services/new"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600"
                >
                  <Plus className="h-4 w-4" />
                  Add First Service
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {servicesWithImages.map((service) => (
                  <article
                    key={service.id}
                    className="flex flex-col gap-5 p-5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:px-7"
                  >
                    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-40">
                      <Image
                        src={service.imageUrl}
                        alt={service.title}
                        fill
                        unoptimized
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-slate-900">
                          {service.title}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                            service.is_active
                              ? "bg-green-50 text-green-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {service.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                        {service.description}
                      </p>

                      <p className="mt-3 text-xs font-semibold text-slate-400">
                        Display order: {service.display_order}
                      </p>
                    </div>

                    <Link
                      href={`/admin/services/${service.id}`}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
                    >
                      <Pencil className="h-4 w-4" />
                      Edit Service
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">{title}</p>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
          {icon}
        </div>
      </div>

      <p className="mt-5 text-3xl font-black text-slate-950">{value}</p>
    </div>
  );
}