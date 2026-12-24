"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "../../lib/supabase/client";

interface GalleryImageDeleteButtonProps {
  imageId: number;
  storagePath: string;
}

export default function GalleryImageDeleteButton({
  imageId,
  storagePath,
}: GalleryImageDeleteButtonProps) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this gallery photo?\n\nThis will permanently remove the photo from the gallery."
    );

    if (!confirmed) return;

    setDeleting(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Your admin session has expired. Please log in again.");
      }

      // DELETE DATABASE RECORD
      const { data: deletedRows, error: databaseError } = await supabase
        .from("gallery_images")
        .delete()
        .eq("id", imageId)
        .select("id");

      if (databaseError) {
        throw new Error(databaseError.message);
      }

      if (!deletedRows || deletedRows.length === 0) {
        throw new Error(
          "The gallery record was not deleted. Please check your admin permissions."
        );
      }

      // DELETE STORAGE IMAGE
      const { error: storageError } = await supabase.storage
        .from("gallery-images")
        .remove([storagePath]);

      if (storageError) {
        console.error("Gallery storage delete error:", storageError);

        window.alert(
          `The gallery record was deleted, but the image file could not be removed from Storage.\n\n${storageError.message}`
        );
      }

      router.refresh();
    } catch (error) {
      console.error("Gallery delete error:", error);

      window.alert(
        error instanceof Error
          ? error.message
          : "Something went wrong while deleting the gallery photo."
      );

      setDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-2 py-2.5 text-xs font-bold text-red-600 transition duration-200 hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2
        className={`h-3.5 w-3.5 ${deleting ? "animate-pulse" : ""}`}
        strokeWidth={2}
      />

      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}