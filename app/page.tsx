import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import { createClient } from "@/lib/supabase/server";

const whatsappNumber = "919822193954";

const whatsappMessage = encodeURIComponent(
  "Hello SANDEEP ENTERPRISES, I found your website and would like to enquire about industrial maintenance, fabrication, erection or manpower services."
);

const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

// =========================================================
// SERVICES - TEXT BASED
// =========================================================

const services = [
  {
    number: "01",
    title: "Structural Steel Fabrication & Erection",
    description:
      "Industrial structural steel fabrication, assembly and on-site erection for industrial and infrastructure requirements.",
  },
  {
    number: "02",
    title: "Industrial Shed & Roofing",
    description:
      "Industrial shed fabrication, structural roofing and installation solutions for industrial facilities.",
  },
  {
    number: "03",
    title: "Piping Fabrication & Erection",
    description:
      "Industrial piping fabrication, installation and erection for plant and infrastructure requirements.",
  },
  {
    number: "04",
    title: "Plant Maintenance",
    description:
      "Industrial plant maintenance and operational support to help maintain efficient site operations.",
  },
  {
    number: "05",
    title: "Crane Maintenance & Technical Support",
    description:
      "Crane maintenance support, including skilled technicians for industrial maintenance requirements.",
  },
  {
    number: "06",
    title: "Painting & Coating",
    description:
      "Industrial painting, protective coating and surface finishing services.",
  },
  {
    number: "07",
    title: "Industrial Cleaning & Support",
    description:
      "Dust collector cleaning, powder cell cleaning and other industrial cleaning requirements.",
  },
  {
    number: "08",
    title: "Technical Manpower Supply",
    description:
      "Supply of skilled technical manpower, including experienced industrial personnel for site requirements.",
  },
  {
    number: "09",
    title: "Fitters & Helpers Supply",
    description:
      "Provision of fitters, helpers and supporting manpower for fabrication, erection and maintenance activities.",
  },
  {
    number: "10",
    title: "CGL-1 & CSD Manpower Support",
    description:
      "Technical manpower and site support for CGL-1 and CSD-related industrial requirements.",
  },
  {
    number: "11",
    title: "ARP Technical Manpower Support",
    description:
      "Technical manpower support for ARP-related industrial operations.",
  },
  {
    number: "12",
    title: "Telecommunication Tower Work",
    description:
      "Manpower and execution support for telecommunication tower-related work.",
  },
  {
    number: "13",
    title: "General Labour Supply",
    description:
      "General labour support for industrial projects, site activities and operational requirements.",
  },
];

// =========================================================
// GALLERY SERVICES - IMAGE BASED
// Kept separate from the Services section.
// =========================================================

const galleryServices = [
  {
    number: "01",
    title: "Structural Steel Fabrication",
    image: "/images/service-01.png",
    description:
      "Structural steel fabrication for industrial, commercial and infrastructure requirements.",
  },
  {
    number: "02",
    title: "Industrial Shed & Roofing",
    image: "/images/service-02.png",
    description:
      "Industrial shed fabrication, roofing and structural solutions for industrial facilities.",
  },
  {
    number: "03",
    title: "Steel Erection",
    image: "/images/service-03.jpeg",
    description:
      "On-site erection and installation of fabricated steel structures with experienced manpower.",
  },
  {
    number: "04",
    title: "Plant Maintenance",
    image: "/images/service-04.jpeg",
    description:
      "Industrial plant maintenance support for ongoing operational and maintenance requirements.",
  },
  {
    number: "05",
    title: "Crane Maintenance",
    image: "/images/service-05.jpeg",
    description:
      "Crane maintenance support along with skilled technicians for industrial maintenance requirements.",
  },
  {
    number: "06",
    title: "Piping Fabrication & Erection",
    image: "/images/service-06.jpeg",
    description:
      "Industrial piping fabrication and erection work for plant and infrastructure requirements.",
  },
  {
    number: "07",
    title: "Technical Manpower Supply",
    image: "/images/service-07.jpeg",
    description:
      "Supply of skilled technicians, fitters, helpers and industrial manpower for project and maintenance requirements.",
  },
  {
    number: "08",
    title: "Industrial Cleaning & Support",
    image: "/images/service-08.jpeg",
    description:
      "Dust collector cleaning, powder cell cleaning and other industrial maintenance support services.",
  },
];

// =========================================================
// STATISTICS
// =========================================================

const stats = [
  {
    value: "25+",
    label: "Years of Experience",
  },
  {
    value: "360°",
    label: "Industrial Support",
  },
  {
    value: "Pune",
    label: "Based in Maharashtra",
  },
];

// =========================================================
// PROJECT TYPES
// =========================================================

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

interface ProjectWithCover extends Project {
  coverImageUrl: string | null;
}

interface UploadedGalleryImage {
  id: number;
  storage_path: string;
  title: string | null;
  description: string | null;
  created_at: string | null;
}

interface GalleryItem {
  id: string;
  number: string;
  title: string;
  image: string;
  description: string;
  category: string;
}

// =========================================================
// INDUSTRY EXPERIENCE
// =========================================================

const industryExperience = [
  {
    name: "Foseco India Limited",
    website: "https://www.foseco.com/",
  },
  {
    name: "ArcelorMittal Nippon Steel India",
    website: "https://www.amns.in/",
  },
];

// =========================================================
// HOMEPAGE
// =========================================================

export default async function Home() {
  const supabase = await createClient();

  const { data: projectData, error: projectsError } = await supabase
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
    .order("created_at", { ascending: false });

  if (projectsError) {
    console.error("Homepage projects fetch error:", projectsError);
  }

  const projects = (projectData as Project[] | null) ?? [];

  const projectsWithCovers: ProjectWithCover[] = projects.map((project) => {
    const coverImage = project.project_images?.find(
      (image) => image.id === project.cover_image_id
    );

    let coverImageUrl: string | null = null;

    if (coverImage) {
      const { data } = supabase.storage
        .from("project-images")
        .getPublicUrl(coverImage.storage_path);

      coverImageUrl = data.publicUrl;
    }

    return {
      ...project,
      coverImageUrl,
    };
  });

  // Fetch photos uploaded through Admin > Manage Gallery.
  const { data: uploadedGalleryData, error: galleryError } = await supabase
    .from("gallery_images")
    .select("id, storage_path, title, description, created_at")
    .order("created_at", { ascending: false });

  if (galleryError) {
    console.error("Homepage gallery fetch error:", galleryError);
  }

  // ============================================================
  // ADMIN-UPLOADED GALLERY PHOTOS
  // Latest uploaded photo appears first.
  // ============================================================

  const uploadedGalleryItems: GalleryItem[] = (
    (uploadedGalleryData as UploadedGalleryImage[] | null) ?? []
  ).map((item) => {
    const { data } = supabase.storage
      .from("gallery-images")
      .getPublicUrl(item.storage_path);

    return {
      id: `uploaded-${item.id}`,
      number: "",
      title: item.title?.trim() || "Gallery Work",
      image: data.publicUrl,
      description:
        item.description?.trim() ||
        "Industrial work by Sandeep Enterprises.",
      category: "Recently Added",
    };
  });

  // ============================================================
  // EXISTING STATIC GALLERY PHOTOS
  // ============================================================

  const staticGalleryItems: GalleryItem[] = galleryServices.map(
    (item) => ({
      id: `static-${item.number}`,
      number: "",
      title: item.title,
      image: item.image,
      description: item.description,
      category: "Industrial Services",
    })
  );

  // ============================================================
  // COMBINE ALL PHOTOS
  // UPLOADED PHOTOS FIRST, STATIC PHOTOS AFTERWARDS
  // ============================================================

  const combinedGalleryItems = [
    ...uploadedGalleryItems,
    ...staticGalleryItems,
  ];

  // ============================================================
  // AUTOMATIC CONTINUOUS NUMBERING
  // ============================================================

  const galleryItems: GalleryItem[] = combinedGalleryItems.map(
    (item, index) => ({
      ...item,
      number: String(index + 1).padStart(2, "0"),
    })
  );

  return (
    <main className="min-h-screen bg-white text-[#111111]">
      <Navbar />

      {/* ========================================================= */}
      {/* HERO */}
      {/* ========================================================= */}

      <section
        id="home"
        className="relative flex min-h-screen items-center overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_45%,rgba(249,115,22,0.10),transparent_32%)]" />

        <div className="relative mx-auto grid w-full max-w-7xl gap-14 px-5 pb-16 pt-32 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pt-36">
          {/* LEFT CONTENT */}

          <div className="flex flex-col justify-center">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-10 bg-orange-500 sm:w-14" />

              <span className="animate-hero text-xs font-bold uppercase tracking-[0.25em] text-orange-500 sm:text-sm">
                Fabrication • Erection • Maintenance
              </span>
            </div>

            <h1 className="animate-hero animate-hero-delay-1 max-w-4xl text-5xl font-black leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl">
              BUILT
              <br />
              <span className="text-orange-500">STRONG.</span>
            </h1>

            <p className="animate-hero animate-hero-delay-2 mt-7 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
              Reliable industrial fabrication, erection, maintenance and
              technical manpower solutions backed by more than 25 years of
              hands-on experience.
            </p>

            <p className="animate-hero animate-hero-delay-3 mt-3 max-w-xl text-sm leading-6 text-gray-500">
              From structural steel and industrial sheds to plant maintenance,
              crane maintenance, piping, technical manpower and customized
              industrial requirements.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#services"
                className="premium-button rounded-full bg-orange-500 px-7 py-3.5 text-center text-sm font-bold text-black transition hover:bg-orange-400"
              >
                Explore Our Services
              </a>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="premium-button rounded-full border border-black/15 px-7 py-3.5 text-center text-sm font-bold text-[#111111] transition hover:border-orange-500 hover:text-orange-500"
              >
                Request a Quote →
              </a>
            </div>

            {/* STATS */}

            <div className="mt-12 grid max-w-xl grid-cols-3 border-t border-black/10 pt-7">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-xl font-black sm:text-3xl">
                    {stat.value}
                  </p>

                  <p className="mt-1 max-w-24 text-[10px] leading-4 text-gray-500 sm:text-xs">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* HERO IMAGE */}

          <div className="relative min-h-[360px] sm:min-h-[460px] lg:min-h-[550px]">
            <div className="animate-hero-image group absolute inset-x-0 top-0 mx-auto h-[340px] w-full max-w-[520px] overflow-hidden border border-orange-500/20 bg-[#F7F7F5] shadow-xl shadow-black/10 sm:h-[440px] lg:right-0 lg:top-1/2 lg:mx-0 lg:h-[520px] lg:w-[520px] lg:-translate-y-1/2">
              <Image
                src="/images/hero.png"
                alt="Sandeep Enterprises industrial fabrication work"
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 520px, 520px"
                className="project-image object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
            </div>

            {/* EXPERIENCE CARD */}

            <div className="animate-floating-card absolute bottom-4 left-2 z-10 border border-black/10 bg-white/95 p-5 shadow-xl backdrop-blur sm:bottom-8 sm:left-0 sm:p-6">
              <p className="text-xs uppercase tracking-widest text-gray-500">
                Established Experience
              </p>

              <p className="mt-2 text-3xl font-black text-orange-500">
                25+ Years
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* ABOUT */}
      {/* ========================================================= */}

      <section
        id="about"
        className="scroll-mt-24 border-t border-black/10 bg-[#F7F7F5]"
      >
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-500 sm:text-sm">
              About Sandeep Enterprises
            </p>

            <h2 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">
              Experience that
              <br />
              <span className="text-orange-500">speaks through work.</span>
            </h2>
          </div>

          <div className="text-base leading-8 text-gray-600 sm:text-lg">
            <p>
              SANDEEP ENTERPRISES is an industrial fabrication, erection,
              maintenance and manpower services business based in Sanaswadi,
              Pune, operated by{" "}
              <span className="font-semibold text-[#111111]">
                Sandip Mahadev Darekar
              </span>
              .
            </p>

            <p className="mt-5">
              With more than 25 years of practical experience, the business
              undertakes a wide range of industrial requirements including
              structural fabrication and erection, plant maintenance, crane
              maintenance, piping, industrial sheds, roofing, painting and
              technical manpower supply.
            </p>

            <p className="mt-5">
              Our capabilities also include supply of technicians for crane
              maintenance, fitters and helpers, industrial cleaning work,
              dust collector and powder cell cleaning, telecommunication tower
              work and general labour requirements.
            </p>

            <div className="mt-8 border-l-2 border-orange-500 pl-5 text-[#111111]">
              Practical industrial experience backed by dependable execution
              and skilled manpower.
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* INDUSTRY EXPERIENCE */}
      {/* ========================================================= */}

      <section className="relative overflow-hidden bg-[#111111] text-white">
        <div className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-orange-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          {/* SECTION HEADER */}

          <div className="mx-auto max-w-5xl text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-orange-500 sm:w-14" />

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-500 sm:text-sm">
                Industry Experience
              </p>

              <span className="h-px w-10 bg-orange-500 sm:w-14" />
            </div>

            <h2 className="mt-6 text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
              SANDEEP ENTERPRISES
              <span className="block text-orange-500">
                WORKS WITH REPUTED
              </span>
              AND WORLD-RENOWNED
              <span className="block">INDUSTRIAL COMPANIES.</span>
            </h2>

            <p className="mx-auto mt-7 max-w-3xl text-base leading-8 text-gray-300 sm:text-lg">
              Our industrial experience includes working with established and
              globally recognized organizations.
            </p>
          </div>

          {/* COMPANY NAMES */}

          <div className="mx-auto mt-14 max-w-5xl">
            <div className="border-y border-white/10">
              {industryExperience.map((company, index) => (
                <a
                  key={company.name}
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${company.name} official website`}
                  className="group flex flex-col gap-5 border-b border-white/10 py-8 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:py-10"
                >
                  <div className="flex items-start gap-6 sm:items-center">
                    <span className="text-sm font-black text-orange-500">
                      0{index + 1}
                    </span>

                    <h3 className="text-2xl font-black leading-tight tracking-tight text-white transition duration-300 group-hover:text-orange-500 sm:text-3xl lg:text-4xl">
                      {company.name}
                    </h3>
                  </div>

                  <span className="text-2xl text-orange-500 transition-transform duration-300 group-hover:translate-x-2">
                    ↗
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* BOTTOM STATEMENT */}

          <div className="mt-12 border-t border-white/10 pt-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500">
              Industrial Capability
            </p>

            <p className="mx-auto mt-3 max-w-3xl text-sm leading-7 text-gray-400 sm:text-base">
              From skilled manpower and maintenance support to fabrication,
              erection and site services, SANDEEP ENTERPRISES delivers
              practical industrial solutions based on project requirements.
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SERVICES */}
      {/* ========================================================= */}

      <section id="services" className="scroll-mt-24 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          {/* SECTION HEADER */}

          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-500 sm:text-sm">
              Our Capabilities
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
              What We Do
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
              Comprehensive industrial services covering fabrication,
              erection, maintenance, technical manpower and complete
              industrial site support.
            </p>
          </div>

          {/* SERVICES GRID */}

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.number}
                className="group relative flex min-h-[230px] flex-col justify-between overflow-hidden border border-black/10 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/50 hover:bg-[#F7F7F5] hover:shadow-xl sm:p-8"
              >
                {/* NUMBER AND ARROW */}

                <div className="flex items-center justify-between">
                  <span className="text-sm font-black tracking-widest text-orange-500">
                    {service.number}
                  </span>

                  <span className="text-xl text-gray-400 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-orange-500">
                    ↗
                  </span>
                </div>

                {/* SERVICE CONTENT */}

                <div className="mt-12">
                  <h3 className="text-xl font-bold leading-7 text-[#111111] sm:text-2xl">
                    {service.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-gray-600">
                    {service.description}
                  </p>
                </div>

                {/* BOTTOM ACCENT */}

                <div className="absolute bottom-0 left-0 h-1 w-0 bg-orange-500 transition-all duration-300 group-hover:w-full" />
              </article>
            ))}
          </div>

          {/* BOTTOM CTA */}

          <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-black/10 pt-8 sm:flex-row">
            <p className="text-sm text-gray-500">
              Have a specific industrial requirement?
            </p>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold text-black transition hover:bg-orange-400"
            >
              Discuss Your Requirement →
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* WHY CHOOSE US */}
      {/* ========================================================= */}

      <section className="border-y border-black/10 bg-[#F7F7F5]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-500 sm:text-sm">
                Why Choose Us
              </p>

              <h2 className="mt-4 text-4xl font-black sm:text-5xl">
                Built on
                <br />
                <span className="text-orange-500">experience.</span>
              </h2>

              <p className="mt-6 max-w-md leading-7 text-gray-600">
                We combine practical industrial experience with skilled
                manpower and flexible execution to support a wide range of
                site requirements.
              </p>
            </div>

            <div className="grid gap-px border border-black/10 bg-black/10 sm:grid-cols-2">
              {[
                [
                  "25+",
                  "Years of practical experience in industrial fabrication, erection and maintenance.",
                ],
                [
                  "01",
                  "Single point of coordination for fabrication, maintenance and manpower requirements.",
                ],
                [
                  "02",
                  "Skilled technicians, fitters, helpers and labour support based on project requirements.",
                ],
                [
                  "03",
                  "Flexible industrial solutions covering fabrication, erection, maintenance and site support.",
                ],
              ].map(([number, text]) => (
                <div
                  key={number}
                  className="bg-white p-7 transition hover:bg-gray-50"
                >
                  <p className="text-2xl font-black text-orange-500">
                    {number}
                  </p>

                  <p className="mt-4 leading-7 text-gray-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* PROJECTS */}
      {/* ========================================================= */}

      <section id="projects" className="scroll-mt-24 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-500 sm:text-sm">
                Our Portfolio
              </p>

              <h2 className="mt-4 text-4xl font-black sm:text-5xl">
                Our Work
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-gray-600 sm:text-base">
              Explore our fabrication, erection and industrial support
              projects. Select a project to view its details and photographs.
            </p>
          </div>

          {projectsWithCovers.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projectsWithCovers.map((project, index) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    {project.coverImageUrl ? (
                      <Image
                        src={project.coverImageUrl}
                        alt={`${project.title} project`}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
                        <span className="text-4xl">▧</span>
                        <span className="mt-2 text-xs font-semibold">
                          Project photo coming soon
                        </span>
                      </div>
                    )}

                    <div className="absolute bottom-4 left-4">
                      <span className="border border-white/40 bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-700 shadow-sm">
                        Project {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    {project.coverImageUrl && (
                      <span className="absolute right-4 top-4 rounded-full bg-orange-500 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-white shadow-lg">
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-500">
                      {project.category || "Fabrication & Erection"}
                    </p>

                    <h3 className="mt-3 text-xl font-black leading-tight text-slate-950">
                      {project.title}
                    </h3>

                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                      {project.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-orange-500" />
                          {project.location}
                        </span>
                      )}

                      {project.year && (
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-orange-500" />
                          {project.year}
                        </span>
                      )}
                    </div>

                    {project.description && (
                      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
                        {project.description}
                      </p>
                    )}

                    <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-5">
                      <span className="text-xs font-medium text-slate-400">
                        View Project
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-500 transition-all group-hover:gap-2.5">
                        Explore
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
              <p className="text-lg font-bold text-slate-800">
                Projects will be displayed here soon.
              </p>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
                Completed projects added through the Admin Panel will appear
                here automatically.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* GALLERY */}
      {/* ========================================================= */}

      <section
        id="gallery"
        className="scroll-mt-24 border-t border-black/10 bg-[#F7F7F5]"
      >
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-500 sm:text-sm">
                Our Gallery
              </p>

              <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
                Explore Our{" "}
                <span className="text-orange-500">Work.</span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-gray-600 sm:text-base">
              Take a closer look at our industrial fabrication, steel erection,
              maintenance and industrial support work.
            </p>
          </div>

          {/* GALLERY IMAGES */}

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {galleryItems.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-2xl border border-black/10 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="project-image object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

                  <span className="absolute left-4 top-4 rounded-full border border-white/30 bg-black/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                    {item.number}
                  </span>

                  <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg text-gray-900 shadow-md transition-colors duration-300 group-hover:bg-orange-500 group-hover:text-white">
                    ↗
                  </span>
                </div>

                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
                    {item.category}
                  </p>

                  <h3 className="mt-2 text-lg font-bold leading-7 text-gray-900">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <a
              href="#contact"
              className="premium-button inline-flex items-center rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold text-black transition hover:bg-orange-400"
            >
              Discuss Your Project
              <span className="ml-2" aria-hidden="true">
                →
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* CONTACT CTA */}
      {/* ========================================================= */}

      <section
        id="contact"
        className="scroll-mt-24 bg-orange-500 text-black"
      >
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col justify-between gap-9 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.25em]">
                Have an Industrial Requirement?
              </p>

              <h2 className="mt-4 max-w-3xl text-4xl font-black leading-tight sm:text-5xl">
                Let&apos;s discuss your fabrication, maintenance or manpower
                requirement.
              </h2>

              <p className="mt-5 max-w-xl text-black/70">
                Contact SANDEEP ENTERPRISES directly for fabrication, erection,
                industrial maintenance, technical manpower and customized work
                requirements.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-black px-7 py-3.5 text-center text-sm font-bold text-white transition hover:bg-black/80"
              >
                WhatsApp Us
              </a>

              <a
                href="tel:+919822193954"
                className="rounded-full border border-black/25 px-7 py-3.5 text-center text-sm font-bold transition hover:bg-black/10"
              >
                Call 9822193954
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}

      <Footer />

      {/* FLOATING WHATSAPP */}

      <WhatsAppButton />
    </main>
  );
}