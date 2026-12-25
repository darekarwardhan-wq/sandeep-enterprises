"use client";

import { useRef, useState, useEffect } from "react";
import type { ChangeEvent, DragEvent } from "react";
import Image from "next/image";

import {
  CheckCircle2,
  ImagePlus,
  Upload,
  X,
  Image as ImageIcon,
} from "lucide-react";

import { createClient } from "../../lib/supabase/client";

export default function GalleryImageUpload() {
  const supabase = createClient();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Clean up the previous preview URL when it changes or component unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // ============================================================
  // FILE VALIDATION
  // ============================================================

  function validateFile(selectedFile: File): boolean {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      return false;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return false;
    }

    return true;
  }

  // ============================================================
  // SELECT FILE
  // ============================================================

  function selectFile(selectedFile?: File) {
    setMessage("");
    setError("");

    if (!selectedFile) return;

    if (!validateFile(selectedFile)) {
      setFile(null);
      setPreviewUrl(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  }

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    selectFile(event.target.files?.[0]);
  }

  // ============================================================
  // DRAG AND DROP
  // ============================================================

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!uploading) {
      setDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();

    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();

    setDragging(false);

    if (uploading) return;

    const droppedFile = event.dataTransfer.files?.[0];

    selectFile(droppedFile);
  }

  // ============================================================
  // REMOVE SELECTED FILE
  // ============================================================

  function removeSelectedFile() {
    setFile(null);
    setPreviewUrl(null);
    setMessage("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // ============================================================
  // UPLOAD GALLERY IMAGE
  // ============================================================

  async function handleUpload() {
    if (!file) {
      setError("Please choose a photo first.");
      return;
    }

    if (!title.trim()) {
      setError("Please enter the work title.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter the work description.");
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    let storagePath = "";
    let storageUploadCompleted = false;

    try {
      const fileExtension =
        file.name.split(".").pop()?.toLowerCase() || "jpg";

      const uniqueName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 10)}.${fileExtension}`;

      storagePath = `gallery/${uniqueName}`;

      // Upload image to Supabase Storage.
      const { error: uploadError } = await supabase.storage
        .from("gallery-images")
        .upload(storagePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      storageUploadCompleted = true;

      // Save image information in the database.
      const { error: databaseError } = await supabase
        .from("gallery_images")
        .insert({
          storage_path: storagePath,
          title: title.trim(),
          description: description.trim(),
        });

      if (databaseError) {
        throw databaseError;
      }

      // Reset form after successful upload.
      setFile(null);
      setPreviewUrl(null);
      setTitle("");
      setDescription("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setMessage("Gallery photo uploaded successfully.");

      window.location.reload();

    } catch (uploadError) {
      console.error("Gallery upload error:", uploadError);

      // Remove uploaded storage file if database insertion fails.
      if (storageUploadCompleted && storagePath) {
        const { error: cleanupError } = await supabase.storage
          .from("gallery-images")
          .remove([storagePath]);

        if (cleanupError) {
          console.error("Storage cleanup error:", cleanupError);
        }
      }

      setError(
        "Unable to save gallery photo. Please check your connection and try again."
      );

    } finally {
      setUploading(false);
    }
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="w-full space-y-5">

      {/* WORK TITLE */}

      <div>
        <label className="mb-2 block text-sm font-bold text-slate-800">
          Work Title <span className="text-red-500">*</span>
        </label>

        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Industrial Structural Fabrication"
          maxLength={150}
          disabled={uploading}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
        />
      </div>

      {/* WORK DESCRIPTION */}

      <div>
        <label className="mb-2 block text-sm font-bold text-slate-800">
          Work Description <span className="text-red-500">*</span>
        </label>

        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe the fabrication, erection or industrial work shown in this photograph..."
          rows={4}
          maxLength={1500}
          disabled={uploading}
          className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
        />

        <p className="mt-1 text-right text-xs text-slate-400">
          {description.length}/1500 characters
        </p>
      </div>

      {/* FILE INPUT */}

      <input
        ref={fileInputRef}
        id="gallery-photo-upload"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        disabled={uploading}
        className="sr-only"
      />

      {/* DRAG AND DROP AREA */}

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-4 transition-all ${
          dragging
            ? "border-orange-500 bg-orange-50"
            : file
              ? "border-orange-300 bg-orange-50/40"
              : "border-slate-200 bg-slate-50/50"
        }`}
      >
        {file && previewUrl ? (
          <div className="space-y-3">

            {/* IMAGE PREVIEW */}

            <div className="relative h-64 overflow-hidden rounded-lg bg-white">
              <Image
                src={previewUrl}
                alt="Selected gallery preview"
                fill
                unoptimized
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {/* FILE INFORMATION */}

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-800">
                  {file.name}
                </p>

                <p className="text-xs text-slate-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB · Ready to upload
                </p>
              </div>

              <button
                type="button"
                onClick={removeSelectedFile}
                disabled={uploading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                aria-label="Remove selected photo"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center py-7 text-center">

            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
              {dragging ? (
                <CheckCircle2 className="h-7 w-7" />
              ) : (
                <ImagePlus className="h-7 w-7" />
              )}
            </div>

            <p className="text-sm font-bold text-slate-800">
              {dragging
                ? "Drop your photo here"
                : "Choose or drag a gallery photo"}
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Drag and drop your image here, or browse your device.
            </p>

            <label
              htmlFor="gallery-photo-upload"
              className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-orange-600"
            >
              <ImageIcon className="h-4 w-4" />
              Browse Photos
            </label>

          </div>
        )}
      </div>

      {/* UPLOAD BUTTON */}

      <button
        type="button"
        onClick={handleUpload}
        disabled={uploading || !file}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
      >
        <Upload className="h-4 w-4" />

        {uploading ? "Uploading Photo..." : "Upload Gallery Photo"}
      </button>

      <p className="text-center text-[11px] text-slate-400">
        JPG, PNG or WEBP · Maximum 5 MB per image
      </p>

      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </div>
      )}

    </div>
  );
}