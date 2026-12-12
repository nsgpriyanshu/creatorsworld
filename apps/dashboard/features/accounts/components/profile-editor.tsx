"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, LoaderCircle, Save, UserRound } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@repo/ui/components/ui/avatar";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { toast } from "@repo/ui/components/ui/sonner";
import {
  PROFILE_AVATAR_BUCKET,
  PROFILE_AVATAR_MAX_SIZE,
  PROFILE_AVATAR_TYPES,
  profileNameSchema,
} from "../lib/profile-schema";
import { createDashboardSupabaseBrowser } from "../../auth/lib/supabase-browser";

type ProfileEditorProps = {
  avatarUrl: string | null;
  email: string;
  initialName: string;
  userId: string;
};

function getInitials(name: string, email: string) {
  const label = name.trim() || email;
  return (
    label
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CW"
  );
}

export function ProfileEditor({
  avatarUrl,
  email,
  initialName,
  userId,
}: ProfileEditorProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initialName);
  const [savedName, setSavedName] = useState(initialName);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = profileNameSchema.safeParse(name);

    if (!validation.success) {
      toast.error(validation.error.issues[0]?.message ?? "Enter a valid name.");
      return;
    }

    setIsSavingName(true);

    try {
      const { error } = await createDashboardSupabaseBrowser().auth.updateUser({
        data: { name: validation.data },
      });

      if (error) {
        throw new Error(error.message);
      }

      setName(validation.data);
      setSavedName(validation.data);
      toast.success("Your name has been updated.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to update your name.",
      );
    } finally {
      setIsSavingName(false);
    }
  }

  async function uploadAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";

    if (!file) return;

    if (!PROFILE_AVATAR_TYPES.some((type) => type === file.type)) {
      toast.error("Choose a JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size > PROFILE_AVATAR_MAX_SIZE) {
      toast.error("Profile pictures must be 5 MB or smaller.");
      return;
    }

    setIsUploadingAvatar(true);

    try {
      const supabase = createDashboardSupabaseBrowser();
      const path = `${userId}/avatar`;
      const { error: uploadError } = await supabase.storage
        .from(PROFILE_AVATAR_BUCKET)
        .upload(path, file, {
          cacheControl: "0",
          contentType: file.type,
          upsert: true,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { error: profileError } = await supabase.auth.updateUser({
        data: { avatar_path: path },
      });

      if (profileError) {
        throw new Error(profileError.message);
      }

      toast.success("Your profile picture has been updated.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update your profile picture.",
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar className="size-20" size="lg">
          {avatarUrl && (
            <AvatarImage
              alt={`${name || "Your"} profile picture`}
              src={avatarUrl}
            />
          )}
          <AvatarFallback className="text-xl">
            {getInitials(name, email)}
          </AvatarFallback>
        </Avatar>
        <div className="space-y-2">
          <p className="text-sm font-medium">Profile picture</p>
          <p className="text-xs text-muted-foreground">
            JPEG, PNG, or WebP. Maximum file size 5 MB.
          </p>
          <input
            accept={PROFILE_AVATAR_TYPES.join(",")}
            className="sr-only"
            onChange={(event) => void uploadAvatar(event)}
            ref={fileInputRef}
            type="file"
          />
          <Button
            className="border-blue-600/20 bg-blue-600/5 text-blue-700 hover:bg-blue-600/10 dark:text-blue-300"
            disabled={isUploadingAvatar}
            onClick={() => fileInputRef.current?.click()}
            type="button"
            variant="outline"
          >
            {isUploadingAvatar ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <Camera aria-hidden="true" />
            )}
            {isUploadingAvatar ? "Uploading..." : "Change picture"}
          </Button>
        </div>
      </div>

      <form className="space-y-4" onSubmit={saveName}>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="profile-name">
            Full name
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <UserRound
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                autoComplete="name"
                className="pl-10"
                id="profile-name"
                maxLength={80}
                onChange={(event) => setName(event.target.value)}
                value={name}
              />
            </div>
            <Button
              className="border-emerald-600/20 bg-emerald-600/5 text-emerald-700 hover:bg-emerald-600/10 dark:text-emerald-300"
              disabled={
                isSavingName ||
                name.trim() === savedName.trim() ||
                name.trim().length < 2
              }
              type="submit"
              variant="outline"
            >
              {isSavingName ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : (
                <Save aria-hidden="true" />
              )}
              {isSavingName ? "Saving..." : "Save name"}
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Check aria-hidden="true" className="size-3.5 text-emerald-600" />
          Email address is managed by your sign-in provider.
        </div>
      </form>
    </div>
  );
}
