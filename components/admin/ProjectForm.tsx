"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  UploadCloud,
  X,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";

interface SelectedProjectPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function ProjectForm() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<string[]>([]);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [year, setYear] = useState("");
  const [description, setDescription] = useState("");

  const [selectedPhotos, setSelectedPhotos] = useState<
    SelectedProjectPhoto[]
  >([]);
  const [coverPhotoId, setCoverPhotoId] = useState<string | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) =>
        URL.revokeObjectURL(url)
      );
      previewUrlsRef.current = [];
    };
  }, []);

  function addFiles(files: File[]) {
    setError("");

    const accepted: SelectedProjectPhoto[] = [];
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
      if (selectedPhotos.length === 0 && !coverPhotoId) {
        setCoverPhotoId(accepted[0].id);
      }

      setSelectedPhotos((current) => [...current, ...accepted]);
    }

    if (rejected.length > 0) {
      setError(
        `Some images were not added. ${rejected.join(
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

    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    addFiles(Array.from(event.dataTransfer.files ?? []));
  }

  function removePhoto(photoId: string) {
    const photo = selectedPhotos.find((item) => item.id === photoId);

    if (photo) {
      URL.revokeObjectURL(photo.previewUrl);

      previewUrlsRef.current = previewUrlsRef.current.filter(
        (url) => url !== photo.previewUrl
      );
    }

    const remaining = selectedPhotos.filter(
      (item) => item.id !== photoId
    );

    setSelectedPhotos(remaining);

    if (coverPhotoId === photoId) {
      setCoverPhotoId(remaining[0]?.id ?? null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    const uploadedStoragePaths: string[] = [];
    let createdProjectId: number | null = null;

    try {
      // 1. Create project record.
      const { data: project, error: projectError } = await supabase
        .from("projects")
        .insert({
          title: title.trim(),
          category: category.trim(),
          location: location.trim() || null,
          year: year ? Number(year) : null,
          description: description.trim() || null,
        })
        .select("id")
        .single();

      if (projectError || !project) {
        throw new Error(
          projectError?.message || "Unable to create the project."
        );
      }

      createdProjectId = project.id;

      // 2. Upload selected photos.
      const uploadedRecords: Array<{
        project_id: number;
        storage_path: string;
      }> = [];

      const uploadedPhotoIds = new Map<string, number>();

      for (const photo of selectedPhotos) {
        const safeFileName = photo.file.name
          .replace(/[^a-zA-Z0-9.-]/g, "-")
          .toLowerCase();

        const storagePath =
          `projects/${project.id}/${crypto.randomUUID()}-${safeFileName}`;

        const { error: uploadError } = await supabase.storage
          .from("project-images")
          .upload(storagePath, photo.file, {
            cacheControl: "3600",
            upsert: false,
            contentType: photo.file.type,
          });

        if (uploadError) {
          throw new Error(
            `Unable to upload "${photo.file.name}": ${uploadError.message}`
          );
        }

        uploadedStoragePaths.push(storagePath);

        uploadedRecords.push({
          project_id: project.id,
          storage_path: storagePath,
        });
      }

      // 3. Save image records.
      if (uploadedRecords.length > 0) {
        const { data: insertedImages, error: imagesError } =
          await supabase
            .from("project_images")
            .insert(uploadedRecords)
            .select("id, storage_path");

        if (imagesError || !insertedImages) {
          throw new Error(
            imagesError?.message ||
              "Unable to save project image records."
          );
        }

        for (let index = 0; index < selectedPhotos.length; index += 1) {
          const selectedPhoto = selectedPhotos[index];
          const uploadedRecord = uploadedRecords[index];

          const insertedRecord = insertedImages.find(
            (item) =>
              item.storage_path === uploadedRecord.storage_path
          );

          if (insertedRecord) {
            uploadedPhotoIds.set(
              selectedPhoto.id,
              insertedRecord.id
            );
          }
        }

        // 4. Set cover photo.
        const chosenCoverId =
          coverPhotoId && uploadedPhotoIds.has(coverPhotoId)
            ? uploadedPhotoIds.get(coverPhotoId)
            : insertedImages[0]?.id;

        if (chosenCoverId) {
          const { error: coverError } = await supabase
            .from("projects")
            .update({ cover_image_id: chosenCoverId })
            .eq("id", project.id);

          if (coverError) {
            throw new Error(
              `Project was created, but the cover image could not be set: ${coverError.message}`
            );
          }
        }
      }

      // 5. Cleanup previews and navigate to project management.
      selectedPhotos.forEach((photo) => {
        URL.revokeObjectURL(photo.previewUrl);
      });

      previewUrlsRef.current = [];

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      router.push("/admin/projects");
      router.refresh();
    } catch (submitError) {
      console.error("Project creation error:", submitError);

      // Cleanup uploaded files.
      if (uploadedStoragePaths.length > 0) {
        const { error: storageCleanupError } = await supabase.storage
          .from("project-images")
          .remove(uploadedStoragePaths);

        if (storageCleanupError) {
          console.error(
            "Project image cleanup error:",
            storageCleanupError
          );
        }
      }

      // Cleanup project record.
      if (createdProjectId !== null) {
        const { error: projectCleanupError } = await supabase
          .from("projects")
          .delete()
          .eq("id", createdProjectId);

        if (projectCleanupError) {
          console.error(
            "Project cleanup error:",
            projectCleanupError
          );
        }
      }

      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong while creating the project."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      {/* PROJECT DETAILS */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
            <MapPin className="h-4 w-4" />
          </div>

          <h3 className="text-sm font-black text-slate-900">
            Project Details
          </h3>
        </div>

        <div className="grid gap-x-5 gap-y-3 md:grid-cols-2">
          {/* PROJECT NAME */}
          <div>
            <label
              htmlFor="project-title"
              className="text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Project Name <span className="text-orange-500">*</span>
            </label>

            <input
              id="project-title"
              type="text"
              required
              maxLength={150}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Industrial Shed Fabrication"
              disabled={loading}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-50 disabled:bg-slate-50"
            />
          </div>

          {/* WORK TYPE */}
          <div>
            <label
              htmlFor="project-category"
              className="text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Work Type <span className="text-orange-500">*</span>
            </label>

            <select
              id="project-category"
              required
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              disabled={loading}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-50 disabled:bg-slate-50"
            >
              <option value="">Select work type</option>
              <option value="Structural Steel Fabrication">
                Structural Steel Fabrication
              </option>
              <option value="Industrial Shed">Industrial Shed</option>
              <option value="Steel Erection">Steel Erection</option>
              <option value="MS Fabrication">MS Fabrication</option>
              <option value="Staircases & Handrails">
                Staircases & Handrails
              </option>
              <option value="Platforms & Structures">
                Platforms & Structures
              </option>
              <option value="Machinery Structures">
                Machinery Structures
              </option>
              <option value="Repair & Modification">
                Repair & Modification
              </option>
              <option value="Custom Work">Custom Work</option>
            </select>
          </div>

          {/* LOCATION */}
          <div>
            <label
              htmlFor="project-location"
              className="text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Location
            </label>

            <input
              id="project-location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Sanaswadi, Pune"
              disabled={loading}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-50 disabled:bg-slate-50"
            />
          </div>

          {/* YEAR */}
          <div>
            <label
              htmlFor="project-year"
              className="text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Year
            </label>

            <input
              id="project-year"
              type="number"
              min="2000"
              max="2100"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              placeholder="2026"
              disabled={loading}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-50 disabled:bg-slate-50"
            />
          </div>
        </div>

        {/* DESCRIPTION */}
        <div className="mt-3">
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="project-description"
              className="text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Description
            </label>

            <span className="text-[10px] text-slate-400">
              {description.length}/2000
            </span>
          </div>

          <textarea
            id="project-description"
            rows={2}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the fabrication or erection work..."
            disabled={loading}
            className="min-h-20 w-full resize-y rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-50 disabled:bg-slate-50"
          />
        </div>
      </section>

      {/* PROJECT PHOTOS */}
      <section className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-orange-500">
              Project Gallery
            </p>

            <h3 className="mt-0.5 text-base font-black text-slate-950">
              Add Project Photos
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              Upload multiple photographs and choose a cover photo.
            </p>
          </div>

          <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
            {selectedPhotos.length} selected
          </span>
        </div>

        <input
          ref={fileInputRef}
          id="new-project-photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFileSelect}
          disabled={loading}
          className="hidden"
        />

        {/* COMPACT DRAG AND DROP AREA */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => {
            if (!loading) fileInputRef.current?.click();
          }}
          className={`flex min-h-[110px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 text-center transition ${
            isDragging
              ? "border-orange-500 bg-orange-50 ring-4 ring-orange-100"
              : "border-slate-200 bg-slate-50/70 hover:border-orange-300 hover:bg-orange-50/40"
          } ${loading ? "cursor-not-allowed opacity-60" : ""}`}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <UploadCloud className="h-5 w-5" />
          </div>

          <p className="mt-2 text-sm font-bold text-slate-800">
            {isDragging
              ? "Drop your project photos here"
              : "Drag and drop project photos here"}
          </p>

          <p className="mt-0.5 text-xs text-slate-500">
            or click to browse your device
          </p>

          <p className="mt-2 text-[10px] font-medium text-slate-400">
            JPG, PNG or WebP · Maximum 5 MB per image
          </p>
        </div>

        {/* SELECTED PHOTOS */}
        {selectedPhotos.length > 0 && (
          <div className="mt-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-xs font-bold text-slate-700">
                Selected photographs
              </p>

              <p className="text-[10px] text-slate-400">
                Select one as the cover
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {selectedPhotos.map((photo, index) => {
                const isCover = coverPhotoId === photo.id;

                return (
                  <div
                    key={photo.id}
                    className={`overflow-hidden rounded-xl border bg-white transition ${
                      isCover
                        ? "border-orange-400 ring-2 ring-orange-100"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="relative aspect-[4/3] bg-slate-100">
                      <Image
                        src={photo.previewUrl}
                        alt={`Selected project photo ${index + 1}`}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, 50vw"
                        className="object-cover"
                      />

                      {isCover && (
                        <span className="absolute left-2 top-2 rounded-full bg-orange-500 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-white shadow">
                          Cover
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => removePhoto(photo.id)}
                        disabled={loading}
                        aria-label={`Remove ${photo.file.name}`}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-500 shadow transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="p-2.5">
                      <p className="truncate text-xs font-bold text-slate-800">
                        {photo.file.name}
                      </p>

                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {(photo.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>

                      <button
                        type="button"
                        onClick={() => setCoverPhotoId(photo.id)}
                        disabled={loading || isCover}
                        className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-bold transition ${
                          isCover
                            ? "bg-orange-50 text-orange-700"
                            : "border border-slate-200 text-slate-600 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                        } disabled:cursor-default`}
                      >
                        {isCover ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Selected as Cover
                          </>
                        ) : (
                          "Set as Cover"
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add More Photos
            </button>
          </div>
        )}
      </section>

      {/* ERROR MESSAGE */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
        >
          {error}
        </div>
      )}

      {/* SUBMIT */}
      <div className="mt-5 flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-slate-400">
          {selectedPhotos.length === 0
            ? "You can create a project without photos and add them later."
            : `${selectedPhotos.length} photo${
                selectedPhotos.length === 1 ? "" : "s"
              } will be uploaded with this project.`}
        </p>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating Project...
            </>
          ) : (
            <>
              <ImagePlus className="h-4 w-4" />
              Create Project
            </>
          )}
        </button>
      </div>
    </form>
  );
}