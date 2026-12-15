import { z } from "zod";

export const BLOG_BLOCK_TYPES = [
  "paragraph",
  "heading",
  "image",
  "code",
  "quote",
  "link",
  "list",
  "callout",
] as const;

export const blogBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("paragraph"),
    text: z.string(),
  }),
  z.object({
    type: z.literal("heading"),
    level: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    text: z.string(),
  }),
  z.object({
    type: z.literal("image"),
    src: z.string(),
    alt: z.string().optional(),
  }),
  z.object({
    type: z.literal("code"),
    language: z.string(),
    code: z.string(),
  }),
  z.object({
    type: z.literal("quote"),
    text: z.string(),
  }),
  z.object({
    type: z.literal("link"),
    text: z.string(),
    href: z.string(),
  }),
  z.object({
    type: z.literal("list"),
    items: z.array(z.string()),
    ordered: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("callout"),
    text: z.string(),
    variant: z.enum(["info", "warning", "success", "error"]),
  }),
]);

export type BlogBlock = z.infer<typeof blogBlockSchema>;

export const contentAuthorSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  role: z.string(),
  avatar_url: z.string(),
  bio: z.string().nullable(),
  created_at: z.string().nullable(),
});

export type ContentAuthor = z.infer<typeof contentAuthorSchema>;

export const contentPostSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  content: z.unknown().transform((value): BlogBlock[] => {
    const parsed = z.array(blogBlockSchema).safeParse(value);
    return parsed.success ? parsed.data : [];
  }),
  thumbnail_url: z.string(),
  tags: z
    .array(z.string())
    .nullable()
    .transform((value) => value ?? []),
  reading_time: z.number().int().nonnegative(),
  published_at: z.string(),
  updated_at: z.string().nullable(),
  is_featured: z
    .boolean()
    .nullable()
    .transform((value) => Boolean(value)),
  status: z
    .string()
    .nullable()
    .transform((value): "draft" | "published" =>
      value === "published" ? "published" : "draft",
    ),
  seo_title: z.string().nullable(),
  seo_description: z.string().nullable(),
  seo_image: z.string().nullable(),
  author_id: z.string().uuid().nullable(),
  created_at: z.string().nullable(),
});

export type ContentPost = z.infer<typeof contentPostSchema>;

const urlOrRelativePathSchema = z
  .string()
  .trim()
  .min(1, "Path or URL is required.")
  .refine(
    (value) =>
      value.startsWith("/") ||
      value.startsWith("https://") ||
      value.startsWith("http://"),
    "Use a relative path (e.g. /assets/...) or https:// URL.",
  );

export const upsertBlogPostInputSchema = z.object({
  id: z.string().uuid().optional(),
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(200),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must use lowercase letters, numbers, and hyphens only.",
    ),
  excerpt: z
    .string()
    .trim()
    .min(10, "Excerpt must be at least 10 characters.")
    .max(500),
  content: z
    .array(blogBlockSchema)
    .min(1, "Add at least one content block to the article."),
  thumbnail_url: urlOrRelativePathSchema,
  tags: z.array(z.string().trim().min(1)).max(12),
  reading_time: z.number().int().min(1).max(180),
  published_at: z.string().min(1, "Publish date is required."),
  is_featured: z.boolean(),
  status: z.enum(["draft", "published"]),
  seo_title: z.string().trim().max(160).nullable(),
  seo_description: z.string().trim().max(320).nullable(),
  seo_image: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        value.startsWith("/") ||
        value.startsWith("https://") ||
        value.startsWith("http://"),
      "SEO image must be a relative path or https:// URL.",
    )
    .nullable(),
  author_id: z
    .string()
    .uuid("Select an author so the live blog page renders properly."),
});

export type UpsertBlogPostInput = z.infer<typeof upsertBlogPostInputSchema>;

export const upsertAuthorInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Author name is required.").max(100),
  role: z.string().trim().min(2, "Author role is required.").max(100),
  avatar_url: urlOrRelativePathSchema,
  bio: z.string().trim().max(500).nullable(),
});

export type UpsertAuthorInput = z.infer<typeof upsertAuthorInputSchema>;

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function estimateReadingTimeMinutes(blocks: BlogBlock[]): number {
  const words = blocks
    .flatMap((block) => {
      switch (block.type) {
        case "paragraph":
        case "heading":
        case "quote":
        case "callout":
          return block.text.split(/\s+/);
        case "link":
          return block.text.split(/\s+/);
        case "list":
          return block.items.flatMap((item) => item.split(/\s+/));
        case "code":
          return block.code.split(/\s+/);
        case "image":
          return block.alt ? block.alt.split(/\s+/) : [];
      }
    })
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 200));
}
