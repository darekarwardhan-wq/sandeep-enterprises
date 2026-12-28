"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Upload,
  X,
  Save,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const BUCKET_NAME = "service-images";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

type Service = {
  id: string;
  title: string;
  slug: string;
  description: string;
  image_path: string;
  work_details: string;
  display_order: number;
  is_active: boolean;
};

type ServiceFormProps = {
  service?: Service;
};

export default function ServiceForm({ service }: ServiceFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState(service?.title ?? "");
  const [description, setDescription] = useState(
    service?.description ?? ""
  );
  const [workDetails, setWorkDetails] = useState(
    service?.work_details ?? ""
  );
  const [displayOrder, setDisplayOrder] = useState(
    String(service?.display_order ?? 0)
  );
  const [isActive, setIsActive] = useState(
    service?.is_active ?? true
  );

  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(
    service?.image_path
      ? supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(service.image_path).data.publicUrl
      : null
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image size must not exceed 10 MB.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!title.trim() || !description.trim()) {
      setError("Please enter the service title and description.");
      return;
    }

    if (!service && !image) {
      setError("Please upload a service image.");
      return;
    }

    setLoading(true);

    let uploadedPath: string | null = null;

    try {
      const serviceId = service?.id ?? crypto.randomUUID();

      let imagePath = service?.image_path ?? "";

      // Upload a new image if selected.
      if (image) {
        const extension = image.name.split(".").pop()?.toLowerCase() || "jpg";
        const fileName = `${crypto.randomUUID()}.${extension}`;
        uploadedPath = `services/${serviceId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(uploadedPath, image, {
            cacheControl: "3600",
            upsert: false,
            contentType: image.type,
          });

        if (uploadError) throw uploadError;

        imagePath = uploadedPath;
      }

      const slugBase = title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const serviceData = {
        id: serviceId,
        title: title.trim(),
        slug: service?.slug ?? `${slugBase}-${serviceId.slice(0, 8)}`,
        description: description.trim(),
        image_path: imagePath,
        work_details: workDetails.trim(),
        display_order: Number(displayOrder) || 0,
        is_active: isActive,
        updated_at: new Date().toISOString(),
      };

      const { error: saveError } = await supabase
        .from("services")
        .upsert(serviceData);

      if (saveError) throw saveError;

      // Remove the previous image after the new image has been saved.
      if (
        service?.image_path &&
        uploadedPath &&
        service.image_path !== uploadedPath
      ) {
        await supabase.storage
          .from(BUCKET_NAME)
          .remove([service.image_path]);
      }

      router.push("/admin/services");
      router.refresh();
    } catch (err) {
      if (uploadedPath) {
        await supabase.storage
          .from(BUCKET_NAME)
          .remove([uploadedPath]);
      }

      console.error("Service save error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving the service."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/admin/services"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-orange-600"
      >
        <ArrowLeft size={16} />
        Back to Services
      </Link>

      <form
        onSubmit={handleSubmit}
        className="space-y-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
      >
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {service ? "Edit Service" : "Service Information"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter the details of the business service.
          </p>
        </div>

        {/* Service Title */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Service Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Structural Steel Fabrication"
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Short Description *
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write a short introduction about this service..."
            rows={4}
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        {/* Work Details */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Work Details
            <span className="ml-2 font-normal text-slate-400">
              (Optional)
            </span>
          </label>
          <textarea
            value={workDetails}
            onChange={(e) => setWorkDetails(e.target.value)}
            placeholder={"Enter the activities included in this service.\nExample:\n• Steel cutting and preparation\n• Welding and assembly\n• Quality inspection"}
            rows={5}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        {/* Image Upload */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Service Image {!service && "*"}
          </label>

          <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center transition hover:border-orange-400 hover:bg-orange-50/30">
            {preview ? (
              <div className="relative h-52 w-full max-w-lg overflow-hidden rounded-lg">
                <Image
                  src={preview}
                  alt="Service preview"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ) : (
              <>
                <Upload size={32} className="mb-3 text-orange-500" />
                <p className="font-semibold text-slate-700">
                  Click to upload service image
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG or WebP (maximum 10 MB)
                </p>
              </>
            )}

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          {image && (
            <button
              type="button"
              onClick={() => {
                setImage(null);
                setPreview(
                  service?.image_path
                    ? supabase.storage
                        .from(BUCKET_NAME)
                        .getPublicUrl(service.image_path).data.publicUrl
                    : null
                );
              }}
              className="mt-2 inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
            >
              <X size={15} />
              Remove selected image
            </button>
          )}
        </div>

        {/* Display Order */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Display Order
          </label>
          <input
            type="number"
            min="0"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
          <p className="mt-1 text-xs text-slate-400">
            Lower numbers appear first on the public website.
          </p>
        </div>

        {/* Status */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Service Status
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Only active services will appear publicly.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            onClick={() => setIsActive((value) => !value)}
            className={`relative h-7 w-12 rounded-full transition ${
              isActive ? "bg-orange-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                isActive ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
          <Link
            href="/admin/services"
            className="rounded-lg border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                {service ? "Update Service" : "Save Service"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}