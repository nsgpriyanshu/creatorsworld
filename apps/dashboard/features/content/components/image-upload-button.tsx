"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { LoaderCircle, Upload } from "lucide-react";
import { Button } from "@repo/ui/components/ui/button";
import { toast } from "@repo/ui/components/ui/sonner";

type ImageUploadButtonProps = {
  folder: "thumbnails" | "inline" | "authors";
  label?: string;
  onUploaded: (url: string) => void;
};

export function ImageUploadButton({
  folder,
  label = "Upload image",
  onUploaded,
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/content/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        url?: string;
        message?: string;
      };

      if (!response.ok || !payload.url) {
        throw new Error(payload.message ?? "Image upload failed.");
      }

      onUploaded(payload.url);
      toast.success("Image uploaded and linked.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to upload image.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <>
      <input
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="sr-only"
        onChange={handleFileChange}
        ref={inputRef}
        type="file"
      />
      <Button
        disabled={isUploading}
        onClick={() => inputRef.current?.click()}
        size="sm"
        type="button"
        variant="outline"
      >
        {isUploading ? (
          <LoaderCircle aria-hidden="true" className="animate-spin" />
        ) : (
          <Upload aria-hidden="true" />
        )}
        {isUploading ? "Uploading..." : label}
      </Button>
    </>
  );
}
