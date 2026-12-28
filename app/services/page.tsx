import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import ServiceFlipCard from "@/components/ServiceFlipCard";
import { createClient } from "@/lib/supabase/server";

const whatsappNumber = "919822193954";

const whatsappMessage = encodeURIComponent(
  "Hello SANDEEP ENTERPRISES, I found your website and would like to discuss a fabrication or erection requirement."
);

const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

export default async function ServicesPage() {
  const supabase = await createClient();

  const { data: services, error } = await supabase
    .from("services")
    .select(
      "id, title, description, image_path, work_details, display_order"
    )
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Unable to fetch services:", error);
  }

  const activeServices = services ?? [];

  return (
    <main className="min-h-screen bg-white text-[#111111]">
      <Navbar />

      {/* PAGE HERO */}

      <section className="relative overflow-hidden border-b border-black/10 pt-32 sm:pt-36">
        <div className="absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(circle_at_70%_40%,rgba(249,115,22,0.10),transparent_42%)]" />

        <div className="absolute right-20 top-28 hidden h-80 w-px rotate-12 bg-orange-500/20 lg:block" />

        <div className="absolute right-40 top-40 hidden h-64 w-px -rotate-12 bg-black/10 lg:block" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-4xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-12 bg-orange-500" />

              <p className="text-xs font-bold uppercase tracking-[0.3em] text-orange-500 sm:text-sm">
                Our Capabilities
              </p>
            </div>

            <h1 className="mt-7 text-5xl font-black leading-[0.95] tracking-tight sm:text-6xl lg:text-8xl">
              FABRICATION.
              <br />
              <span className="text-orange-500">ERECTION.</span>
            </h1>

            <p className="mt-8 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
              Comprehensive fabrication and erection solutions for
              industrial, commercial and customized requirements.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="border border-black/10 bg-gray-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                25+ Years Experience
              </span>

              <span className="border border-black/10 bg-gray-50 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Sanaswadi, Pune
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES INTRO */}

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 border-b border-black/10 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-500">
                What We Do
              </p>

              <h2 className="mt-3 text-3xl font-black sm:text-4xl">
                Services built around your requirement.
              </h2>
            </div>

            <p className="max-w-md text-sm leading-6 text-gray-500">
              Explore our fabrication, erection and industrial services.
              Discover the work included in each service.
            </p>
          </div>
        </div>
      </section>

      {/* DYNAMIC SERVICES */}

      <section className="bg-[#F7F7F5]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          {activeServices.length > 0 ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {activeServices.map((service, index) => {
                const { data } = supabase.storage
                  .from("service-images")
                  .getPublicUrl(service.image_path);

                return (
                  <ServiceFlipCard
                    key={service.id}
                    number={String(index + 1).padStart(2, "0")}
                    title={service.title}
                    description={service.description}
                    workDetails={service.work_details ?? ""}
                    imageUrl={data.publicUrl}
                  />
                );
              })}
            </div>
          ) : (
            <div className="border border-black/10 bg-white px-6 py-16 text-center">
              <h3 className="text-xl font-bold">
                Our services are being updated.
              </h3>

              <p className="mt-3 text-sm text-gray-500">
                Please contact us for information about our services.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* PROCESS */}

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-500">
                How We Work
              </p>

              <h2 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">
                From requirement
                <br />
                <span className="text-orange-500">to execution.</span>
              </h2>

              <p className="mt-5 max-w-md leading-7 text-gray-600">
                Every project can have different requirements. We discuss
                the work, understand the site and then plan the fabrication
                or erection scope accordingly.
              </p>
            </div>

            <div className="grid gap-px border border-black/10 bg-black/10 sm:grid-cols-2">
              {[
                {
                  number: "01",
                  title: "Understand",
                  text: "Discuss the project, requirements, dimensions and site conditions.",
                },
                {
                  number: "02",
                  title: "Plan",
                  text: "Determine the appropriate fabrication, assembly and erection requirements.",
                },
                {
                  number: "03",
                  title: "Fabricate",
                  text: "Carry out the required structural or customized fabrication work.",
                },
                {
                  number: "04",
                  title: "Execute",
                  text: "Complete erection, installation or site work according to the project scope.",
                },
              ].map((step) => (
                <div
                  key={step.number}
                  className="bg-[#F7F7F5] p-7 transition hover:bg-white sm:p-8"
                >
                  <p className="text-sm font-black text-orange-500">
                    {step.number}
                  </p>

                  <h3 className="mt-8 text-xl font-bold">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-gray-600">
                    {step.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}

      <section className="bg-orange-500 text-black">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.25em]">
                Have a Requirement?
              </p>

              <h2 className="mt-3 max-w-2xl text-3xl font-black leading-tight sm:text-4xl">
                Tell us what you need. We&apos;ll discuss the work with you.
              </h2>

              <p className="mt-4 max-w-xl text-black/70">
                Contact SANDEEP ENTERPRISES directly for fabrication,
                erection, structural and customized work requirements.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-black px-7 py-3.5 text-center text-sm font-bold text-white transition hover:bg-black/80"
              >
                Discuss on WhatsApp →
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

      <Footer />
      <WhatsAppButton />
    </main>
  );
}