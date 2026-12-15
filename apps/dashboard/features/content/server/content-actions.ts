"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  contentAuthorSchema,
  contentPostSchema,
  upsertAuthorInputSchema,
  upsertBlogPostInputSchema,
  type ContentAuthor,
  type ContentPost,
  type UpsertAuthorInput,
  type UpsertBlogPostInput,
} from "../lib/content-schema";
import {
  createDashboardSupabaseAdmin,
  requireStaffSession,
} from "../../dashboard/server/supabase-admin";

export type ContentActionResult<T = void> =
  | ([T] extends [void] ? { ok: true } : { ok: true; data: T })
  | { ok: false; error: string };

const idSchema = z.object({ id: z.string().uuid() });

export async function upsertBlogPostAction(
  input: UpsertBlogPostInput,
): Promise<ContentActionResult<ContentPost>> {
  try {
    await requireStaffSession();

    const parsed = upsertBlogPostInputSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the blog post fields.",
      };
    }

    const adminClient = createDashboardSupabaseAdmin();
    if (!adminClient) {
      return {
        ok: false,
        error: "SUPABASE_SERVICE_ROLE_KEY is not configured.",
      };
    }

    const data = parsed.data;
    const publishedAtIso = new Date(data.published_at).toISOString();
    if (Number.isNaN(new Date(data.published_at).getTime())) {
      return { ok: false, error: "Enter a valid publish date and time." };
    }

    // apps/web's getFeaturedPost() expects at most one featured post (.single()).
    if (data.is_featured) {
      const clearQuery = adminClient
        .from("blogs")
        .update({ is_featured: false })
        .eq("is_featured", true);

      if (data.id) {
        await clearQuery.neq("id", data.id);
      } else {
        await clearQuery;
      }
    }

    const payload = {
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt,
      content: data.content,
      thumbnail_url: data.thumbnail_url,
      tags: data.tags,
      reading_time: data.reading_time,
      published_at: publishedAtIso,
      updated_at: new Date().toISOString(),
      is_featured: data.is_featured,
      status: data.status,
      seo_title: data.seo_title || null,
      seo_description: data.seo_description || null,
      seo_image: data.seo_image || null,
      author_id: data.author_id,
    };

    const query = data.id
      ? adminClient
          .from("blogs")
          .update(payload)
          .eq("id", data.id)
          .select(
            "id,slug,title,excerpt,content,thumbnail_url,tags,reading_time,published_at,updated_at,is_featured,status,seo_title,seo_description,seo_image,author_id,created_at",
          )
          .single()
      : adminClient
          .from("blogs")
          .insert(payload)
          .select(
            "id,slug,title,excerpt,content,thumbnail_url,tags,reading_time,published_at,updated_at,is_featured,status,seo_title,seo_description,seo_image,author_id,created_at",
          )
          .single();

    const { data: savedRow, error } = await query;

    if (error) {
      if (error.code === "23505") {
        return {
          ok: false,
          error: "A blog post with that slug already exists.",
        };
      }
      return { ok: false, error: error.message };
    }

    const parsedSaved = contentPostSchema.safeParse(savedRow);
    if (!parsedSaved.success) {
      return { ok: false, error: "Saved post returned invalid format." };
    }

    revalidatePath("/dashboard/content");
    revalidatePath("/dashboard");

    return { ok: true, data: parsedSaved.data };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Unable to save blog post.",
    };
  }
}

export async function deleteBlogPostAction(input: {
  id: string;
}): Promise<ContentActionResult> {
  try {
    await requireStaffSession();

    const parsed = idSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Invalid blog post ID." };
    }

    const adminClient = createDashboardSupabaseAdmin();
    if (!adminClient) {
      return {
        ok: false,
        error: "SUPABASE_SERVICE_ROLE_KEY is not configured.",
      };
    }

    const { error } = await adminClient
      .from("blogs")
      .delete()
      .eq("id", parsed.data.id);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/dashboard/content");
    revalidatePath("/dashboard");

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Unable to delete blog post.",
    };
  }
}

export async function upsertAuthorAction(
  input: UpsertAuthorInput,
): Promise<ContentActionResult<ContentAuthor>> {
  try {
    await requireStaffSession();

    const parsed = upsertAuthorInputSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Check the author fields.",
      };
    }

    const adminClient = createDashboardSupabaseAdmin();
    if (!adminClient) {
      return {
        ok: false,
        error: "SUPABASE_SERVICE_ROLE_KEY is not configured.",
      };
    }

    const payload = {
      name: parsed.data.name,
      role: parsed.data.role,
      avatar_url: parsed.data.avatar_url,
      bio: parsed.data.bio || null,
    };

    const query = parsed.data.id
      ? adminClient
          .from("authors")
          .update(payload)
          .eq("id", parsed.data.id)
          .select("id,name,role,avatar_url,bio,created_at")
          .single()
      : adminClient
          .from("authors")
          .insert(payload)
          .select("id,name,role,avatar_url,bio,created_at")
          .single();

    const { data: savedAuthor, error } = await query;

    if (error) {
      return { ok: false, error: error.message };
    }

    const parsedAuthor = contentAuthorSchema.safeParse(savedAuthor);
    if (!parsedAuthor.success) {
      return { ok: false, error: "Saved author returned invalid format." };
    }

    revalidatePath("/dashboard/content");
    revalidatePath("/dashboard");

    return { ok: true, data: parsedAuthor.data };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Unable to save author.",
    };
  }
}
