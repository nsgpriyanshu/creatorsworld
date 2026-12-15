import {
  contentAuthorSchema,
  contentPostSchema,
  type ContentAuthor,
  type ContentPost,
} from "../lib/content-schema";
import {
  createDashboardSupabaseAdmin,
  isServiceRoleConfigured,
} from "../../dashboard/server/supabase-admin";

export type ContentStudioData = {
  serviceRoleConfigured: boolean;
  error?: string;
  posts: ContentPost[];
  authors: ContentAuthor[];
};

export async function getContentStudioData(): Promise<ContentStudioData> {
  const serviceRoleConfigured = isServiceRoleConfigured();
  const adminClient = createDashboardSupabaseAdmin();

  if (!adminClient) {
    return {
      serviceRoleConfigured,
      posts: [],
      authors: [],
    };
  }

  const [postsRes, authorsRes] = await Promise.all([
    adminClient
      .from("blogs")
      .select(
        "id,slug,title,excerpt,content,thumbnail_url,tags,reading_time,published_at,updated_at,is_featured,status,seo_title,seo_description,seo_image,author_id,created_at",
      )
      .order("published_at", { ascending: false }),
    adminClient
      .from("authors")
      .select("id,name,role,avatar_url,bio,created_at")
      .order("created_at", { ascending: false }),
  ]);

  if (postsRes.error) {
    return {
      serviceRoleConfigured,
      error: postsRes.error.message,
      posts: [],
      authors: [],
    };
  }

  if (authorsRes.error) {
    return {
      serviceRoleConfigured,
      error: authorsRes.error.message,
      posts: [],
      authors: [],
    };
  }

  const parsedPosts = contentPostSchema.array().safeParse(postsRes.data);
  const parsedAuthors = contentAuthorSchema.array().safeParse(authorsRes.data);

  if (!parsedPosts.success || !parsedAuthors.success) {
    return {
      serviceRoleConfigured,
      error: "Unable to parse blog posts or authors from database.",
      posts: [],
      authors: [],
    };
  }

  return {
    serviceRoleConfigured,
    posts: parsedPosts.data,
    authors: parsedAuthors.data,
  };
}
