"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  RotateCcw,
  Wrench,
  HardHat,
  Layers3,
  Settings,
  Construction,
} from "lucide-react";

type ServiceFlipCardProps = {
  title: string;
  description: string;
  workDetails: string;
  imageUrl: string;
  number: string;
};

const scopeIcons = [
  Construction,
  HardHat,
  Layers3,
  Settings,
  Wrench,
];

export default function ServiceFlipCard({
  title,
  description,
  workDetails,
  imageUrl,
  number,
}: ServiceFlipCardProps) {
  const [flipped, setFlipped] = useState(false);

  const scopeItems = workDetails
    ? workDetails
        .split(/\n|•/)
        .map((item) => item.replace(/^[-\s]+/, "").trim())
        .filter(Boolean)
    : [];

  return (
    <div
      className="group h-[460px] w-full cursor-pointer outline-none"
      style={{ perspective: "1400px" }}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
    >
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-label={`${flipped ? "Show image for" : "Show details for"} ${title}`}
        aria-pressed={flipped}
        className="relative h-full w-full rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-4"
      >
        <div
          className="relative h-full w-full transition-transform duration-700 ease-in-out"
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* ================= FRONT SIDE ================= */}

          <div
            className="absolute inset-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-lg transition-shadow duration-300 group-hover:shadow-2xl"
            style={{ backfaceVisibility: "hidden" }}
          >
            <Image
              src={imageUrl}
              alt={title}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />

            {/* Service number */}

            <div className="absolute left-6 top-6">
              <span className="rounded-md border border-white/30 bg-black/40 px-3 py-2 text-xs font-bold tracking-widest text-white backdrop-blur-md">
                {number}
              </span>
            </div>

            {/* Explore arrow */}

            <div className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:border-orange-500 group-hover:bg-orange-500">
              <ArrowRight size={21} />
            </div>

            {/* Front content */}

            <div className="absolute inset-x-0 bottom-0 p-7 text-white">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-orange-400">
                Sandeep Enterprises
              </p>

              <h3 className="text-2xl font-extrabold leading-tight">
                {title}
              </h3>

              <div className="mt-5 flex items-center gap-2 text-xs font-medium text-white/75">
                <span className="h-px w-7 bg-orange-500" />
                Hover or tap to explore
              </div>
            </div>
          </div>

          {/* ================= BACK SIDE ================= */}

          <div
            className="absolute inset-0 overflow-hidden rounded-2xl border border-orange-500 bg-[#101722] text-white shadow-2xl"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            {/* Background pattern */}

            <div className="pointer-events-none absolute inset-0 opacity-[0.05]">
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)",
                  backgroundSize: "35px 35px",
                }}
              />
            </div>

            {/* Orange glow */}

            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-orange-500/10 blur-3xl" />

            <div className="relative flex h-full min-h-0 flex-col p-6 sm:p-7">

              {/* Header - Fixed */}

              <div className="flex shrink-0 items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-8 bg-orange-500" />

                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-400">
                    Our Service
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-500/40 bg-orange-500/10 text-orange-400">
                  <RotateCcw size={18} />
                </div>
              </div>

              {/* Service title - Fixed */}

              <div className="mt-5 flex shrink-0 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-orange-500/40 bg-orange-500/10 text-orange-400">
                  <Wrench size={25} strokeWidth={1.8} />
                </div>

                <h3 className="text-xl font-extrabold leading-tight sm:text-[22px]">
                  {title}
                </h3>
              </div>

              {/* Divider */}

              <div className="mt-4 h-[2px] w-12 shrink-0 bg-orange-500" />

              {/* Scrollable content - No separate Work Scope box */}

              <div className="service-card-scroll mt-4 min-h-0 flex-1 overflow-y-auto pr-3">

                {/* Description */}

                <p className="text-[13px] leading-6 text-slate-300">
                  {description}
                </p>

                {/* Work Scope */}

                <div className="mt-6 pb-3">

                  <div className="mb-5 flex items-center gap-3">
                    <h4 className="shrink-0 text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
                      Work Scope
                    </h4>

                    <div className="h-px flex-1 bg-white/20" />
                  </div>

                  {scopeItems.length > 0 ? (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-5">
                      {scopeItems.map((item, index) => {
                        const Icon =
                          scopeIcons[index % scopeIcons.length];

                        return (
                          <div
                            key={`${item}-${index}`}
                            className="flex min-w-0 items-start gap-2.5"
                          >
                            <Icon
                              size={20}
                              strokeWidth={1.8}
                              className="mt-0.5 shrink-0 text-orange-400"
                            />

                            <span className="break-words text-xs leading-5 text-slate-200">
                              {item}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
  <p className="text-sm font-medium text-slate-400">
    N/A
  </p>
)}
                </div>
              </div>

              {/* Bottom section - Fixed */}

              <div className="mt-3 flex shrink-0 items-center justify-between border-t border-white/10 pt-3">
                <span className="text-[10px] text-slate-400">
                  Quality • Safety • Reliability
                </span>

                <span className="flex items-center gap-1.5 text-[10px] text-orange-400">
                  <RotateCcw size={12} />
                  Flip to return
                </span>
              </div>
            </div>
          </div>
        </div>
      </button>

      {/* Custom scrollbar */}

      <style jsx>{`
        .service-card-scroll {
          scrollbar-width: thin;
          scrollbar-color: #f97316 #263244;
          overscroll-behavior: contain;
        }

        .service-card-scroll::-webkit-scrollbar {
          width: 6px;
        }

        .service-card-scroll::-webkit-scrollbar-track {
          background: #263244;
          border-radius: 10px;
        }

        .service-card-scroll::-webkit-scrollbar-thumb {
          background: #f97316;
          border-radius: 10px;
        }

        .service-card-scroll::-webkit-scrollbar-thumb:hover {
          background: #fb923c;
        }
      `}</style>
    </div>
  );
}