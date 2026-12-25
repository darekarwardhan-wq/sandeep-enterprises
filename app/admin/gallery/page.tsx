import { redirect } from "next/navigation";
import Image from "next/image";
import {
  Image as ImageIcon,
  Images,
  Upload,
} from "lucide-react";

import AdminSidebar from "../../../components/admin/AdminSidebar";
import AdminMobileNav from "../../../components/admin/AdminMobileNav";
import GalleryImageUpload from "@/components/admin/GalleryImageUpload";
import GalleryImageDeleteButton from "@/components/admin/GalleryImageDeleteButton";
import GalleryImageEditButton from "@/components/admin/GalleryImageEditButton";

import { createClient } from "@/lib/supabase/server";

interface GalleryImage {
  id: number;
  storage_path: string;
  title: string | null;
  description: string | null;
  created_at: string;
}

export default async function AdminGalleryPage() {
  const supabase = await createClient();

  // CHECK ADMIN LOGIN
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  // GET GALLERY IMAGES
  const { data: galleryImages, error } = await supabase
    .from("gallery_images")
    .select("id, storage_path, title, description, created_at")
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error("Gallery fetch error:", error);
  }

  const images: GalleryImage[] = galleryImages ?? [];

  // CREATE PUBLIC IMAGE URLS
  const imagesWithUrls = images.map((image) => {
    const { data: publicUrlData } = supabase.storage
      .from("gallery-images")
      .getPublicUrl(image.storage_path);

    return {
      ...image,
      publicUrl: publicUrlData.publicUrl,
    };
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <AdminSidebar />

      <div className="min-w-0 flex-1">
        <AdminMobileNav />

        {/* HEADER */}
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-6 lg:px-8">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500">
                SANDEEP ENTERPRISES
              </p>

              <h1 className="mt-1 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
                Gallery Management
              </h1>
            </div>

            <div className="hidden items-center gap-4 sm:flex">
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Administrator
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {user.email}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-orange-200 bg-orange-50 text-sm font-black text-orange-500">
                {user.email?.charAt(0).toUpperCase() || "A"}
              </div>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <section className="mx-auto max-w-7xl px-5 py-8 sm:px-6 sm:py-10 lg:px-8">

          {/* PAGE INTRO */}
          <div className="mb-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span className="h-px w-10 bg-orange-500" />

                  <p className="text-xs font-black uppercase tracking-[0.25em] text-orange-500">
                    General Work Photos
                  </p>
                </div>

                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                  Manage Gallery
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
                  Upload general fabrication, erection, workshop and site
                  photos that will appear in the public website gallery.
                </p>
              </div>

              {/* PHOTO COUNT */}
              <div className="flex shrink-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-500">
                  <Images className="h-4 w-4" />
                </div>

                <div>
                  <p className="text-lg font-black text-slate-900">
                    {images.length}
                  </p>

                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                    Photos
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* UPLOAD CARD */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <Upload className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Upload Gallery Photos
                  </h3>

                  <p className="mt-0.5 text-xs text-slate-400">
                    These images are independent of your projects.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <GalleryImageUpload />
            </div>
          </div>

          {/* GALLERY PHOTOS */}
          <div className="mt-10">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Uploaded Images
                </p>

                <h3 className="mt-1 text-xl font-black text-slate-950">
                  Gallery Photos
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your uploaded work photographs.
                </p>
              </div>

              <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-500">
                {images.length} {images.length === 1 ? "Photo" : "Photos"}
              </span>
            </div>

            {/* EMPTY STATE */}
            {imagesWithUrls.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-slate-50 text-slate-300">
                  <ImageIcon className="h-6 w-6" />
                </div>

                <h4 className="mt-5 text-lg font-bold text-slate-800">
                  No gallery photos yet
                </h4>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Upload your general work photos above. They will appear
                  here on your website gallery.
                </p>
              </div>
            )}

            {/* IMAGE GRID */}
            {imagesWithUrls.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {imagesWithUrls.map((image) => (
                  <article
                    key={image.id}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg"
                  >
                    {/* IMAGE */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                      <Image
                        src={image.publicUrl}
                        alt={
                          image.title ||
                          "Sandeep Enterprises gallery photo"
                        }
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />

                      <span className="absolute left-3 top-3 rounded-md bg-slate-950/75 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm">
                        Gallery
                      </span>
                    </div>

                    {/* PHOTO INFORMATION */}
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex-1">
                        <h4 className="line-clamp-2 text-sm font-bold leading-6 text-slate-900">
                          {image.title || "Untitled Gallery Photo"}
                        </h4>

                        <p className="mt-2 line-clamp-3 text-xs leading-6 text-slate-500">
                          {image.description || "No description added."}
                        </p>
                      </div>

                      {/* IMAGE ID */}
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="text-[10px] font-semibold text-slate-400">
                          IMAGE #{image.id}
                        </span>

                        <span className="rounded-full bg-green-50 px-2.5 py-1 text-[9px] font-bold text-green-700">
                          Uploaded
                        </span>
                      </div>

                      {/* ACTION BUTTONS */}
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <GalleryImageEditButton
                          imageId={image.id}
                          storagePath={image.storage_path}
                          publicUrl={image.publicUrl}
                          title={image.title}
                          description={image.description}
                        />

                        <GalleryImageDeleteButton
                          imageId={image.id}
                          storagePath={image.storage_path}
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* INFORMATION NOTE */}
          <div className="mt-10 rounded-2xl border border-orange-100 bg-orange-50/60 p-5">
            <div className="flex gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-black text-orange-500 shadow-sm">
                !
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Gallery vs Projects
                </h4>

                <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
                  Gallery photos are general work images and are not
                  connected to any specific project. Project photos should
                  continue to be uploaded from Manage Projects.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}