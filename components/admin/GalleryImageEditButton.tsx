"use client";

import {
  useEffect,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

import Image from "next/image";
import { createPortal } from "react-dom";

import {
  Pencil,
  X,
  Save,
  ImagePlus,
  Loader2,
  Image as ImageIcon,
  FileImage,
} from "lucide-react";

import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";

interface GalleryImageEditButtonProps {
  imageId: number;
  storagePath: string;
  publicUrl: string;
  title: string | null;
  description: string | null;
}

export default function GalleryImageEditButton({
  imageId,
  storagePath,
  publicUrl,
  title: initialTitle,
  description: initialDescription,
}: GalleryImageEditButtonProps) {
  const router = useRouter();

  const [supabase] = useState(() => createClient());

  const [isOpen, setIsOpen] = useState(false);

  const [title, setTitle] = useState(initialTitle ?? "");
  const [description, setDescription] = useState(
    initialDescription ?? ""
  );

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(publicUrl);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  // ============================================================
  // MODAL SCROLL CONTROL AND ESCAPE KEY
  // ============================================================

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  // ============================================================
  // TEMPORARY IMAGE PREVIEW CLEANUP
  // ============================================================

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // ============================================================
  // OPEN MODAL
  // ============================================================

  function openModal() {
    setTitle(initialTitle ?? "");
    setDescription(initialDescription ?? "");

    setFile(null);
    setPreviewUrl(publicUrl);

    setError("");
    setIsOpen(true);
  }

  // ============================================================
  // CLOSE MODAL
  // ============================================================

  function closeModal() {
    if (saving) return;

    setIsOpen(false);

    setFile(null);
    setPreviewUrl(publicUrl);

    setError("");

    setTitle(initialTitle ?? "");
    setDescription(initialDescription ?? "");
  }

  // ============================================================
  // VALIDATE AND SELECT REPLACEMENT IMAGE
  // ============================================================

  function handleSelectedFile(selectedFile: File) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    const newPreview = URL.createObjectURL(selectedFile);

    setFile(selectedFile);
    setPreviewUrl(newPreview);
    setError("");
  }

  // ============================================================
  // FILE INPUT CHANGE
  // ============================================================

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      handleSelectedFile(selectedFile);
    }

    // Allow selecting the same file again.
    event.target.value = "";
  }

  // ============================================================
  // DRAG AND DROP HANDLERS
  // ============================================================

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!saving) {
      event.dataTransfer.dropEffect = "copy";
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();

    // Avoid flickering when moving between children inside the drop zone.
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();

    setIsDragging(false);

    if (saving) return;

    const droppedFiles = Array.from(event.dataTransfer.files);
    const droppedImage = droppedFiles.find((item) =>
      item.type.startsWith("image/")
    );

    if (!droppedImage) {
      setError("Please drop a JPG, PNG or WebP image.");
      return;
    }

    handleSelectedFile(droppedImage);
  }

  // ============================================================
  // REMOVE SELECTED REPLACEMENT IMAGE
  // ============================================================

  function removeSelectedFile() {
    setFile(null);
    setPreviewUrl(publicUrl);
    setError("");
  }

  // ============================================================
  // SAVE GALLERY DETAILS
  // ============================================================

  async function handleSave() {
    setError("");

    if (!title.trim()) {
      setError("Please enter the work title.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter the work description.");
      return;
    }

    if (saving) return;

    setSaving(true);

    let newStoragePath: string | null = null;
    let databaseUpdated = false;

    try {
      // CHECK AUTHENTICATION

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in again.");
      }

      // UPLOAD REPLACEMENT IMAGE

      if (file) {
        const extension =
          file.name.split(".").pop()?.toLowerCase() || "jpg";

        newStoragePath =
          `gallery/${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 10)}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("gallery-images")
          .upload(newStoragePath, file, {
            contentType: file.type,
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }
      }

      // UPDATE DATABASE

      const updateData: {
        title: string;
        description: string;
        storage_path?: string;
      } = {
        title: title.trim(),
        description: description.trim(),
      };

      if (newStoragePath) {
        updateData.storage_path = newStoragePath;
      }

      const {
        data: updatedRows,
        error: updateError,
      } = await supabase
        .from("gallery_images")
        .update(updateData)
        .eq("id", imageId)
        .select("id");

      if (updateError) {
        throw new Error(updateError.message);
      }

      if (!updatedRows || updatedRows.length === 0) {
        throw new Error(
          "Gallery record could not be updated. Please check admin permissions."
        );
      }

      databaseUpdated = true;

      // REMOVE OLD IMAGE AFTER DATABASE UPDATE

      if (newStoragePath) {
        const { error: removeError } = await supabase.storage
          .from("gallery-images")
          .remove([storagePath]);

        if (removeError) {
          console.error(
            "Old image cleanup error:",
            removeError
          );

          window.alert(
            "The gallery entry was updated, but the previous image could not be removed from Storage."
          );
        }
      }

      // SUCCESS

      setIsOpen(false);

      setFile(null);
      setPreviewUrl(publicUrl);

      setError("");

      router.refresh();
    } catch (err) {
      // CLEAN UP NEW UPLOAD IF DATABASE UPDATE FAILED

      if (newStoragePath && !databaseUpdated) {
        const { error: cleanupError } = await supabase.storage
          .from("gallery-images")
          .remove([newStoragePath]);

        if (cleanupError) {
          console.error(
            "Replacement image cleanup error:",
            cleanupError
          );
        }
      }

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating the photo."
      );
    } finally {
      setSaving(false);
    }
  }

  // ============================================================
  // EDIT MODAL
  // ============================================================

  const modal = (
    <div
      className="fixed inset-0 z-[99999] overflow-y-auto overscroll-contain bg-slate-950/70 px-3 py-5 backdrop-blur-md sm:px-6 sm:py-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`edit-gallery-title-${imageId}`}
        className="relative mx-auto my-2 flex min-h-0 w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:my-4 sm:rounded-3xl"
      >

        {/* ======================================================
            MODAL HEADER
        ====================================================== */}

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-8 sm:py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
              <Pencil className="h-5 w-5" />
            </div>

            <div>
              <h2
                id={`edit-gallery-title-${imageId}`}
                className="text-lg font-black tracking-tight text-slate-950 sm:text-xl"
              >
                Edit Gallery Photo
              </h2>

              <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
                Update your work photo and information.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeModal}
            disabled={saving}
            aria-label="Close editing window"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* ======================================================
            MODAL BODY
        ====================================================== */}

        <div className="grid min-h-0 lg:grid-cols-[0.95fr_1.05fr]">

          {/* LEFT SIDE: IMAGE PREVIEW */}

          <div className="border-b border-slate-100 bg-slate-50 p-5 sm:p-7 lg:border-b-0 lg:border-r">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">
              Image Preview
            </p>

            <h3 className="mt-1 text-lg font-black text-slate-900">
              Gallery Photograph
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Preview your current image or select a replacement.
            </p>

            {/* IMAGE PREVIEW WITH DRAG AND DROP */}

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative mt-5 overflow-hidden rounded-2xl border-2 bg-white shadow-sm transition-all duration-200 ${
                isDragging
                  ? "border-orange-500 ring-4 ring-orange-100"
                  : "border-slate-200"
              }`}
            >
              <div className="relative flex min-h-[220px] items-center justify-center bg-slate-100 sm:min-h-[280px]">
                {previewUrl ? (
                  <Image
                    src={previewUrl}
                    alt="Gallery photo preview"
                    width={1200}
                    height={800}
                    unoptimized
                    className={`max-h-[350px] h-auto w-full object-contain transition-opacity ${
                      isDragging ? "opacity-30" : "opacity-100"
                    }`}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-slate-400">
                    <ImageIcon className="h-10 w-10" />

                    <span className="text-xs">
                      No image available
                    </span>
                  </div>
                )}

                {isDragging && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-orange-50/90">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg">
                      <ImagePlus className="h-8 w-8" />
                    </div>

                    <h4 className="mt-4 text-lg font-black text-orange-700">
                      Drop Your Photo Here
                    </h4>

                    <p className="mt-2 text-xs font-medium text-orange-600">
                      Release to replace the current image
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 bg-white px-4 py-3">
                <div className="flex items-center gap-2">
                  <FileImage className="h-4 w-4 text-orange-500" />

                  <span className="text-xs font-bold text-slate-600">
                    Gallery Image
                  </span>
                </div>

                <span className="text-[10px] font-bold text-slate-400">
                  ID #{imageId}
                </span>
              </div>
            </div>

            <p className="mt-2 text-center text-[11px] font-medium text-slate-400">
              Drag an image from your computer and drop it here to replace the photo.
            </p>

            {/* REPLACE PHOTO */}

            <div className="mt-5">
              <label
                htmlFor={`replace-gallery-${imageId}`}
                className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orange-200 bg-white px-5 py-6 text-center transition hover:border-orange-400 hover:bg-orange-50/50"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <ImagePlus className="h-5 w-5" />
                </div>

                <span className="mt-3 text-sm font-black text-slate-800">
                  {file ? "Choose Another Photo" : "Replace Photo"}
                </span>

                <span className="mt-1 text-xs text-slate-400">
                  Click to select a new photograph
                </span>
              </label>

              <input
                id={`replace-gallery-${imageId}`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />

              <p className="mt-2 text-center text-[10px] leading-5 text-slate-400">
                Supported formats: JPG, PNG and WebP.
                <br />
                Maximum file size: 5 MB.
              </p>

              {file && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-3 py-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-green-700">
                      New image selected
                    </p>

                    <p className="mt-1 truncate text-xs font-semibold text-green-800">
                      {file.name}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={removeSelectedFile}
                    className="shrink-0 rounded-lg p-2 text-green-700 transition hover:bg-green-100"
                    aria-label="Remove selected replacement image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDE: PHOTO INFORMATION */}

          <div className="bg-white p-5 sm:p-7 lg:p-8">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">
              Photo Information
            </p>

            <h3 className="mt-1 text-lg font-black text-slate-900">
              Work Details
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Provide information about the fabrication or erection work shown in this photograph.
            </p>

            <div className="mt-6 space-y-6">

              {/* TITLE */}

              <div>
                <label
                  htmlFor={`gallery-title-${imageId}`}
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Work Title
                  <span className="ml-1 text-orange-500">*</span>
                </label>

                <input
                  id={`gallery-title-${imageId}`}
                  type="text"
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  placeholder="e.g. Industrial Structural Fabrication"
                  maxLength={150}
                  disabled={saving}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-orange-400 focus:ring-4 focus:ring-orange-50 disabled:bg-slate-50"
                />

                <p className="mt-2 text-right text-[10px] text-slate-400">
                  {title.length}/150 characters
                </p>
              </div>

              {/* DESCRIPTION */}

              <div>
                <label
                  htmlFor={`gallery-description-${imageId}`}
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Work Description
                  <span className="ml-1 text-orange-500">*</span>
                </label>

                <textarea
                  id={`gallery-description-${imageId}`}
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  placeholder="Describe the work, materials, fabrication process, erection activities or project details..."
                  rows={7}
                  maxLength={1000}
                  disabled={saving}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm leading-7 text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-orange-400 focus:ring-4 focus:ring-orange-50 disabled:bg-slate-50"
                />

                <p className="mt-2 text-right text-[10px] text-slate-400">
                  {description.length}/1000 characters
                </p>
              </div>

              {/* ERROR */}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600"
                >
                  {error}
                </div>
              )}

              {/* INFORMATION */}

              <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                <p className="text-xs font-bold text-slate-800">
                  Important
                </p>

                <p className="mt-1 text-xs leading-6 text-slate-500">
                  Your changes will update the existing gallery entry. Replacing the photograph is optional.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================
            MODAL FOOTER
        ====================================================== */}

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-8">
          <button
            type="button"
            onClick={closeModal}
            disabled={saving}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  // ============================================================
  // COMPONENT RETURN
  // ============================================================

  return (
    <>
      {/* EDIT BUTTON */}

      <button
        type="button"
        onClick={openModal}
        className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-2 py-2.5 text-xs font-bold text-orange-700 transition duration-200 hover:border-orange-300 hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:ring-offset-2"
      >
        <Pencil className="h-3.5 w-3.5" />
        Edit Photo
      </button>

      {/* RENDER MODAL OUTSIDE THE GALLERY CARD */}

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(modal, document.body)}
    </>
  );
}