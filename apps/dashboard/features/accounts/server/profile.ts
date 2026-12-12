import { PROFILE_AVATAR_BUCKET } from "../lib/profile-schema";
import { createDashboardSupabaseServer } from "../../auth/server/supabase";

export async function getDashboardAvatarUrl(
  userId: string,
  avatarPath: unknown,
): Promise<string | null> {
  const expectedPath = `${userId}/avatar`;
  if (avatarPath !== expectedPath) {
    return null;
  }

  const supabase = await createDashboardSupabaseServer();
  const { data, error } = await supabase.storage
    .from(PROFILE_AVATAR_BUCKET)
    .createSignedUrl(expectedPath, 60 * 60);

  if (error) {
    throw new Error(`Unable to load your profile picture: ${error.message}`);
  }

  return data.signedUrl;
}
