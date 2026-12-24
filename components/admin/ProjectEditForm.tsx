"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";

interface ExistingProjectImage {
  id: number;
  storage_path: string;
  url: string;
}

interface Project {
  id: number;
  title: string;
  category: string;
  location: string | null;
  year: number | null;
  description: string | null;
}

interface NewProjectImage {
  id: string;
  file: File;
  previewUrl: string;
}

interface ProjectEditFormProps {
  project: Project;
  images: ExistingProjectImage[];
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const inputClass =
  "mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-4 focus:ring-orange-50 disabled:bg-slate-50";

const labelClass =
  "text-[11px] font-bold uppercase tracking-[0.1em] text-slate-600";

export default function ProjectEditForm({
  project,
  images,
}: ProjectEditFormProps) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<string[]>([]);

  const [title, setTitle] = useState(project.title);
  const [category, setCategory] = useState(project.category);
  const [location, setLocation] = useState(project.location ?? "");
  const [year, setYear] = useState(
    project.year ? String(project.year) : ""
  );
  const [description, setDescription] = useState(
    project.description ?? ""
  );

  const [removedImageIds, setRemovedImageIds] = useState<number[]>([]);
  const [newImages, setNewImages] = useState<NewProjectImage[]>([]);
  const [coverSelection, setCoverSelection] = useState<string>(
    images[0] ? `existing-${images[0].id}` : ""
  );

  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) =>
        URL.revokeObjectURL(url)
      );
      previewUrlsRef.current = [];
    };
  }, []);

  const visibleImages = images.filter(
    (image) => !removedImageIds.includes(image.id)
  );

  function addFiles(files: File[]) {
    setError("");
    setSuccess("");

    const accepted: NewProjectImage[] = [];
    const rejected: string[] = [];

    for (const file of files) {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        rejected.push(`${file.name}: unsupported file type`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        rejected.push(`${file.name}: larger than 5 MB`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.push(previewUrl);

      accepted.push({
        id: crypto.randomUUID(),
        file,
        previewUrl,
      });
    }

    if (accepted.length > 0) {
      setNewImages((current) => {
        const next = [...current, ...accepted];

        if (!coverSelection && next.length > 0) {
          setCoverSelection(`new-${next[0].id}`);
        }

        return next;
      });
    }

    if (rejected.length > 0) {
      setError(
        `${rejected.join(
          "; "
        )}. Use JPG, PNG or WebP images up to 5 MB each.`
      );
    }
  }

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (
      !event.currentTarget.contains(
        event.relatedTarget as Node | null
      )
    ) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    addFiles(Array.from(event.dataTransfer.files ?? []));
  }

  function removeNewImage(imageId: string) {
    const image = newImages.find((item) => item.id === imageId);

    if (image) {
      URL.revokeObjectURL(image.previewUrl);

      previewUrlsRef.current = previewUrlsRef.current.filter(
        (url) => url !== image.previewUrl
      );
    }

    const remaining = newImages.filter(
      (item) => item.id !== imageId
    );

    setNewImages(remaining);

    if (coverSelection === `new-${imageId}`) {
      const firstExisting = visibleImages[0];

      setCoverSelection(
        firstExisting
          ? `existing-${firstExisting.id}`
          : remaining[0]
            ? `new-${remaining[0].id}`
            : ""
      );
    }
  }

  function markExistingImageForRemoval(imageId: number) {
    setRemovedImageIds((current) => [...current, imageId]);

    if (coverSelection === `existing-${imageId}`) {
      const nextExisting = visibleImages.find(
        (item) => item.id !== imageId
      );

      setCoverSelection(
        nextExisting
          ? `existing-${nextExisting.id}`
          : newImages[0]
            ? `new-${newImages[0].id}`
            : ""
      );
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    if (!title.trim() || !category.trim()) {
      setError("Project name and work type are required.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const uploadedPaths: string[] = [];
    let insertedImageIds: number[] = [];

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error(
          "Your admin session has expired. Please log in again."
        );
      }

      // 1. Update project information.
      const { error: updateError } = await supabase
        .from("projects")
        .update({
          title: title.trim(),
          category: category.trim(),
          location: location.trim() || null,
          year: year ? Number(year) : null,
          description: description.trim() || null,
        })
        .eq("id", project.id);

      if (updateError) throw updateError;

      // 2. Upload newly selected photographs.
      const newImageRecords: Array<{
        project_id: number;
        storage_path: string;
      }> = [];

      for (const image of newImages) {
        const safeName = image.file.name
          .replace(/[^a-zA-Z0-9.-]/g, "-")
          .toLowerCase();

        const storagePath = `projects/${project.id}/${crypto.randomUUID()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("project-images")
          .upload(storagePath, image.file, {
            cacheControl: "3600",
            upsert: false,
            contentType: image.file.type,
          });

        if (uploadError) {
          throw new Error(
            `Could not upload "${image.file.name}": ${uploadError.message}`
          );
        }

        uploadedPaths.push(storagePath);

        newImageRecords.push({
          project_id: project.id,
          storage_path: storagePath,
        });
      }

      // 3. Insert database records for newly uploaded photographs.
      const insertedNewImages: Array<{
        id: number;
        storage_path: string;
      }> = [];

      if (newImageRecords.length > 0) {
        const { data, error: insertError } = await supabase
          .from("project_images")
          .insert(newImageRecords)
          .select("id, storage_path");

        if (insertError || !data) {
          throw new Error(
            insertError?.message ||
              "Could not save the new project image records."
          );
        }

        insertedNewImages.push(...data);
        insertedImageIds = data.map((item) => item.id);
      }

      // 4. Remove images marked for deletion from Storage and database.
      const imagesToRemove = images.filter((image) =>
        removedImageIds.includes(image.id)
      );

      if (imagesToRemove.length > 0) {
        const paths = imagesToRemove.map(
          (image) => image.storage_path
        );

        const { error: storageDeleteError } = await supabase.storage
          .from("project-images")
          .remove(paths);

        if (storageDeleteError) {
          throw new Error(
            `Could not remove existing image files: ${storageDeleteError.message}`
          );
        }

        const { error: databaseDeleteError } = await supabase
          .from("project_images")
          .delete()
          .in(
            "id",
            imagesToRemove.map((image) => image.id)
          );

        if (databaseDeleteError) {
          throw new Error(
            `Image files were removed, but their database records could not be deleted: ${databaseDeleteError.message}`
          );
        }
      }

      // 5. Resolve the selected cover image.
      let finalCoverId: number | null = null;

      if (coverSelection.startsWith("existing-")) {
        const selectedId = Number(
          coverSelection.replace("existing-", "")
        );

        const stillExists = images.some(
          (image) =>
            image.id === selectedId &&
            !removedImageIds.includes(image.id)
        );

        if (stillExists) finalCoverId = selectedId;
      } else if (coverSelection.startsWith("new-")) {
        const selectedNewId = coverSelection.replace("new-", "");

        const selectedNewImage = newImages.find(
          (image) => image.id === selectedNewId
        );

        if (selectedNewImage) {
          const matchingRecord = insertedNewImages.find(
            (record) => {
              const index = newImageRecords.findIndex(
                (item) =>
                  item.storage_path === record.storage_path
              );

              return newImages[index]?.id === selectedNewId;
            }
          );

          finalCoverId = matchingRecord?.id ?? null;
        }
      }

      if (!finalCoverId) {
        const firstRemainingExisting = images.find(
          (image) => !removedImageIds.includes(image.id)
        );

        finalCoverId =
          firstRemainingExisting?.id ??
          insertedNewImages[0]?.id ??
          null;
      }

      const { error: coverError } = await supabase
        .from("projects")
        .update({ cover_image_id: finalCoverId })
        .eq("id", project.id);

      if (coverError) throw coverError;

      // 6. Clean up local preview URLs and refresh the admin page.
      newImages.forEach((image) =>
        URL.revokeObjectURL(image.previewUrl)
      );

      previewUrlsRef.current = [];
      setNewImages([]);
      setRemovedImageIds([]);

      setSuccess("Project details and photographs updated successfully.");

      router.refresh();
    } catch (submitError) {
      console.error("Project update error:", submitError);

      // Best-effort cleanup of newly uploaded files if the save failed.
      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("project-images")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error("New image cleanup error:", cleanupError);
        }
      }

      if (insertedImageIds.length > 0) {
        const { error: cleanupRecordsError } = await supabase
          .from("project_images")
          .delete()
          .in("id", insertedImageIds);

        if (cleanupRecordsError) {
          console.error(
            "New image record cleanup error:",
            cleanupRecordsError
          );
        }
      }

      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong while updating the project."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Project Information */}
      <section>
        <div className="mb-4">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-orange-500">
            Project Information
          </p>

          <h3 className="mt-1 text-base font-black text-slate-950">
            Update project details
          </h3>
        </div>

        <div className="grid gap-x-5 gap-y-3 md:grid-cols-2">
          <div>
            <label htmlFor="edit-project-title" className={labelClass}>
              Project Name <span className="text-orange-500">*</span>
            </label>

            <input
              id="edit-project-title"
              type="text"
              required
              maxLength={150}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={saving}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="edit-project-category"
              className={labelClass}
            >
              Work Type <span className="text-orange-500">*</span>
            </label>

            <select
              id="edit-project-category"
              required
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              disabled={saving}
              className={inputClass}
            >
              <option value="Structural Steel Fabrication">
                Structural Steel Fabrication
              </option>
              <option value="Industrial Shed">Industrial Shed</option>
              <option value="Steel Erection">Steel Erection</option>
              <option value="MS Fabrication">MS Fabrication</option>
              <option value="Staircases & Handrails">
                Staircases &amp; Handrails
              </option>
              <option value="Platforms & Structures">
                Platforms &amp; Structures
              </option>
              <option value="Machinery Structures">
                Machinery Structures
              </option>
              <option value="Repair & Modification">
                Repair &amp; Modification
              </option>
              <option value="Custom Work">Custom Work</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="edit-project-location"
              className={labelClass}
            >
              Location
            </label>

            <input
              id="edit-project-location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              disabled={saving}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="edit-project-year" className={labelClass}>
              Year
            </label>

            <input
              id="edit-project-year"
              type="number"
              min="2000"
              max="2100"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              disabled={saving}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-3">
          <label
            htmlFor="edit-project-description"
            className={labelClass}
          >
            Description
          </label>

          <textarea
            id="edit-project-description"
            rows={2}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            disabled={saving}
            className={`${inputClass} h-20 resize-y py-2.5 leading-6`}
          />

          <p className="mt-1 text-right text-[10px] text-slate-400">
            {description.length}/2000 characters
          </p>
        </div>
      </section>

      {/* Project Gallery */}
      <section className="border-t border-slate-100 pt-5">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-orange-500">
              Project Gallery
            </p>

            <h3 className="mt-1 text-base font-black text-slate-950">
              Manage project photographs
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Keep existing photos, add new ones, remove unwanted photos
              and choose the cover.
            </p>
          </div>

          <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
            {visibleImages.length + newImages.length} photo(s)
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFileSelect}
          disabled={saving}
          className="hidden"
        />

        {/* Drag and Drop Upload Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => {
            if (!saving) fileInputRef.current?.click();
          }}
          className={`flex min-h-[110px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 text-center transition ${
            isDragging
              ? "border-orange-500 bg-orange-50 ring-4 ring-orange-100"
              : "border-slate-200 bg-slate-50/70 hover:border-orange-300 hover:bg-orange-50/40"
          } ${saving ? "cursor-not-allowed opacity-60" : ""}`}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
            <UploadCloud className="h-5 w-5" />
          </div>

          <p className="mt-2 text-xs font-black text-slate-800">
            {isDragging
              ? "Drop photos here"
              : "Drag and drop project photos"}
          </p>

          <p className="mt-1 text-[11px] text-slate-500">
            or click to browse your device
          </p>

          <p className="mt-1.5 text-[10px] text-slate-400">
            JPG, PNG or WebP · Maximum 5 MB per image
          </p>
        </div>

        {/* Existing and New Photos */}
        {(visibleImages.length > 0 || newImages.length > 0) && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visibleImages.map((image) => {
              const isCover =
                coverSelection === `existing-${image.id}`;

              return (
                <div
                  key={`existing-${image.id}`}
                  className={`overflow-hidden rounded-xl border bg-white ${
                    isCover
                      ? "border-orange-400 ring-2 ring-orange-100"
                      : "border-slate-200"
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.url}
                      alt={`${title} project photograph`}
                      className="h-full w-full object-cover"
                    />

                    {isCover && (
                      <span className="absolute left-2 top-2 rounded-full bg-orange-500 px-2 py-1 text-[8px] font-black uppercase tracking-wider text-white">
                        Cover Photo
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        markExistingImageForRemoval(image.id)
                      }
                      disabled={saving}
                      aria-label="Remove project photo"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-600 shadow transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="p-2.5">
                    <p className="truncate text-[11px] font-bold text-slate-700">
                      Project image #{image.id}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setCoverSelection(`existing-${image.id}`)
                      }
                      disabled={saving || isCover}
                      className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[10px] font-bold ${
                        isCover
                          ? "bg-orange-50 text-orange-700"
                          : "border border-slate-200 text-slate-600 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" />
                      {isCover ? "Selected as Cover" : "Set as Cover"}
                    </button>
                  </div>
                </div>
              );
            })}

            {newImages.map((image) => {
              const isCover = coverSelection === `new-${image.id}`;

              return (
                <div
                  key={`new-${image.id}`}
                  className={`overflow-hidden rounded-xl border bg-white ${
                    isCover
                      ? "border-orange-400 ring-2 ring-orange-100"
                      : "border-slate-200"
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.previewUrl}
                      alt={image.file.name}
                      className="h-full w-full object-cover"
                    />

                    <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-1 text-[8px] font-black uppercase tracking-wider text-white">
                      New Photo
                    </span>

                    <button
                      type="button"
                      onClick={() => removeNewImage(image.id)}
                      disabled={saving}
                      aria-label="Remove newly selected photo"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-600 shadow transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="p-2.5">
                    <p className="truncate text-[11px] font-bold text-slate-700">
                      {image.file.name}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setCoverSelection(`new-${image.id}`)
                      }
                      disabled={saving || isCover}
                      className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[10px] font-bold ${
                        isCover
                          ? "bg-orange-50 text-orange-700"
                          : "border border-slate-200 text-slate-600 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" />
                      {isCover ? "Selected as Cover" : "Set as Cover"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={saving}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-bold text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700 disabled:opacity-50"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          Add More Photos
        </button>
      </section>

      {/* Error and Success Messages */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-3.5 py-2.5 text-xs font-semibold leading-5 text-green-700"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-5 text-slate-400">
          Project details and photo changes will be saved together.
        </p>

        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => router.push("/admin/projects")}
            disabled={saving}
            className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-2.5 text-xs font-black text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              "Save All Changes"
            )}
          </button>
        </div>
      </div>
    </form>
  );
}