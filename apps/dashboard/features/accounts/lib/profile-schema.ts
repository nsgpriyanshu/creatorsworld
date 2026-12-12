import { z } from "zod";

export const profileNameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters.")
  .max(80, "Name must be 80 characters or fewer.");

export const PROFILE_AVATAR_BUCKET = "profile";
export const PROFILE_AVATAR_MAX_SIZE = 5 * 1024 * 1024;
export const PROFILE_AVATAR_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
