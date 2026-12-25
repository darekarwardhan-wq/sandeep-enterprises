import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Images,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import WhatsAppButton from "@/components/WhatsAppButton";
import { createClient } from "@/lib/supabase/server";

interface ProjectPageProps {
  params: Promise<{
    id: string;
  }>;
}

interface ProjectImage {
  id: number;
  storage_path: string;
}

interface Project {
  id: number;
  title: string;
  category: string | null;
  location: string | null;
  year: number | null;
  description: string | null;
  cover_image_id: number | null;
  project_images: ProjectImage[];
}

export default async function ProjectDetailPage({
  params,
}: ProjectPageProps) {
  const { id } = await params;
  const projectId = Number(id);

  if (!Number.isInteger(projectId)) {
    notFound();
  }

  const supabase = await createClient();

  // FETCH PROJECT
  const { data: projectData, error } = await supabase
    .from("projects")
    .select(`
      id,
      title,
      category,
      location,
      year,
      description,
      cover_image_id,
      project_images!project_images_project_id_fkey (
        id,
        storage_path
      )
    `)
    .eq("id", projectId)
    .single();

  if (error || !projectData) {
    notFound();
  }

  const project = projectData as Project;

  // SORT IMAGES WITH COVER PHOTO FIRST
  const sortedImages = [...(project.project_images ?? [])].sort(
    (a, b) => {
      if (a.id === project.cover_image_id) return -1;
      if (b.id === project.cover_image_id) return 1;
      return a.id - b.id;
    }
  );

  // GENERATE PUBLIC IMAGE URLS
  const images = sortedImages.map((image) => {
    const { data } = supabase.storage
      .from("project-images")
      .getPublicUrl(image.storage_path);

    return {
      ...image,
      publicUrl: data.publicUrl,
    };
  });

  // SELECT COVER PHOTO
  const coverImage =
    images.find((image) => image.id === project.cover_image_id) ??
    images[0] ??
    null;

  // REMAINING PHOTOS
  const additionalImages = coverImage
    ? images.filter((image) => image.id !== coverImage.id)
    : [];

  // WHATSAPP
  const whatsappMessage = encodeURIComponent(
    `Hello Sandeep Enterprises, I am interested in discussing a fabrication or erection requirement similar to "${project.title}".`
  );

  const whatsappUrl = `https://wa.me/919822193954?text=${whatsappMessage}`;

  return (
    <main className="min-h-screen bg-white text-slate-950">

      {/* NAVBAR */}
      <Navbar />

      {/* BACK TO PROJECTS */}
      <div className="border-b border-slate-100 bg-white pt-24">
        <div className="mx-auto w-full max-w-[1500px] px-5 pb-3 sm:px-8 lg:px-12">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
        </div>
      </div>

      {/* PROJECT DETAILS HEADER */}
      <section className="border-b border-slate-100 bg-[#f8f9fb]">
        <div className="mx-auto w-full max-w-[1500px] px-5 py-5 sm:px-8 lg:px-12">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.22em] text-orange-600">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                Project Details
              </p>

              <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                {project.title}
              </h1>

              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                {project.category || "Fabrication & Erection"}
              </p>
            </div>

          </div>

          {/* PROJECT INFORMATION */}
          <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-slate-200 pt-4 text-sm text-slate-600">

            {project.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-orange-500" />
                <span>{project.location}</span>
              </div>
            )}

            {project.year && (
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-orange-500" />
                <span>{project.year}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-orange-500" />
              <span>
                {images.length}{" "}
                {images.length === 1 ? "Photograph" : "Photographs"}
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* PROJECT OVERVIEW */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-[1500px] px-5 py-7 sm:px-8 lg:px-12">

          {/* SECTION HEADING */}
          <div className="mb-5">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-orange-600">
              Completed Work
            </p>

            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
              Project Overview
            </h2>
          </div>

          {/* COVER PHOTO + WORK DESCRIPTION */}
          <div className="grid items-stretch gap-5 lg:grid-cols-[0.85fr_1.15fr] xl:gap-6">

            {/* COVER PHOTO */}
            <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

              {coverImage ? (
                <>
                  <div className="relative h-[280px] overflow-hidden bg-slate-100 lg:h-[340px]">

                    <Image
                      src={coverImage.publicUrl}
                      alt={`${project.title} cover photograph`}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />

                    <span className="absolute left-4 top-4 rounded-full bg-orange-500 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-white shadow-md">
                      Cover Photo
                    </span>

                  </div>

                  <div className="border-t border-slate-100 bg-white px-4 py-3">
                    <p className="text-sm font-bold text-slate-700">
                      {project.title}
                    </p>

                    <p className="mt-0.5 text-xs text-slate-500">
                      Main Project Photograph
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex min-h-[280px] items-center justify-center bg-slate-50">
                  <div className="text-center">
                    <ImageIcon className="mx-auto h-10 w-10 text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-500">
                      No cover photograph available
                    </p>
                  </div>
                </div>
              )}

            </div>

            {/* WORK DESCRIPTION */}
            <aside className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

              {/* DESCRIPTION HEADING */}
              <div className="flex items-center gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <ImageIcon className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-orange-600">
                    Work Description
                  </p>

                  <h3 className="text-xl font-black text-slate-950">
                    About This Work
                  </h3>
                </div>

              </div>

              <div className="my-5 h-px bg-slate-100" />

              {/* DESCRIPTION TEXT */}
              <p className="whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-base">
                {project.description ||
                  "This project was completed by Sandeep Enterprises, involving fabrication and erection work with a focus on quality workmanship and reliable execution."}
              </p>

              {/* WORK CATEGORY */}
              {project.category && (
                <div className="mt-6 rounded-lg bg-slate-50 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Type of Work
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {project.category}
                  </p>
                </div>
              )}

              {/* ENQUIRY BUTTON */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto flex w-full items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-600 lg:mt-8"
              >
                <MessageCircle className="h-4 w-4" />
                Enquire About This Project
              </a>

            </aside>

          </div>
        </div>
      </section>

      {/* ADDITIONAL PROJECT PHOTOGRAPHS */}
      {additionalImages.length > 0 && (
        <section className="border-t border-slate-100 bg-[#fafafa]">
          <div className="mx-auto w-full max-w-[1500px] px-5 py-8 sm:px-8 lg:px-12">

            {/* GALLERY HEADING */}
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.22em] text-orange-600">
                  Project Gallery
                </p>

                <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                  Additional Photographs
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  More photographs of this completed project.
                </p>
              </div>

              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600">
                <Images className="h-4 w-4 text-orange-500" />
                {additionalImages.length} Additional{" "}
                {additionalImages.length === 1 ? "Photo" : "Photos"}
              </div>

            </div>

            {/* THREE PHOTOS PER ROW ON DESKTOP */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

              {additionalImages.map((image, index) => (
                <div
                  key={image.id}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                >

                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">

                    <Image
                      src={image.publicUrl}
                      alt={`${project.title} additional photograph ${index + 1}`}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-black text-slate-700 shadow-sm">
                      PHOTO {String(index + 2).padStart(2, "0")}
                    </span>

                  </div>

                  <div className="border-t border-slate-100 px-4 py-3">
                    <p className="text-sm font-bold text-slate-700">
                      Project Photograph {index + 2}
                    </p>
                  </div>

                </div>
              ))}

            </div>

          </div>
        </section>
      )}

      {/* FLOATING WHATSAPP BUTTON */}
      <WhatsAppButton />

    </main>
  );
}