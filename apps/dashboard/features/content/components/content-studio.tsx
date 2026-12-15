"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock2,
  ExternalLink,
  FileText,
  Globe2,
  LoaderCircle,
  Plus,
  Save,
  Search,
  Sparkles,
  Star,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@repo/ui/components/ui/alert-dialog";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@repo/ui/components/ui/avatar";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { Input } from "@repo/ui/components/ui/input";
import { toast } from "@repo/ui/components/ui/sonner";
import { WEB_APP_URL } from "../../dashboard/data/company-modules";
import { formatShortDate } from "../../dashboard/lib/formatters";
import {
  estimateReadingTimeMinutes,
  slugifyTitle,
  type BlogBlock,
  type ContentAuthor,
  type ContentPost,
} from "../lib/content-schema";
import {
  deleteBlogPostAction,
  upsertAuthorAction,
  upsertBlogPostAction,
} from "../server/content-actions";
import { BlockEditor } from "./block-editor";
import { ImageUploadButton } from "./image-upload-button";

type ContentStudioProps = {
  initialPosts: ContentPost[];
  initialAuthors: ContentAuthor[];
  serviceRoleConfigured: boolean;
  initialError?: string;
};

type PostDraft = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: BlogBlock[];
  thumbnail_url: string;
  tagsInput: string;
  reading_time: number;
  published_at_local: string;
  is_featured: boolean;
  status: "draft" | "published";
  seo_title: string;
  seo_description: string;
  seo_image: string;
  author_id: string;
};

type AuthorDraft = {
  id?: string;
  name: string;
  role: string;
  avatar_url: string;
  bio: string;
};

function toDateTimeLocal(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 16);
  }
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function createEmptyPostDraft(defaultAuthorId: string): PostDraft {
  return {
    title: "",
    slug: "",
    excerpt: "",
    content: [{ type: "paragraph", text: "" }],
    thumbnail_url: "/assets/brand/logo-main-dark-1024x1024.png",
    tagsInput: "Engineering, Web",
    reading_time: 3,
    published_at_local: toDateTimeLocal(new Date().toISOString()),
    is_featured: false,
    status: "draft",
    seo_title: "",
    seo_description: "",
    seo_image: "",
    author_id: defaultAuthorId,
  };
}

function postToDraft(post: ContentPost, fallbackAuthorId: string): PostDraft {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content:
      post.content.length > 0
        ? post.content
        : [{ type: "paragraph", text: "" }],
    thumbnail_url: post.thumbnail_url,
    tagsInput: post.tags.join(", "),
    reading_time: Math.max(1, post.reading_time),
    published_at_local: toDateTimeLocal(post.published_at),
    is_featured: post.is_featured,
    status: post.status,
    seo_title: post.seo_title ?? "",
    seo_description: post.seo_description ?? "",
    seo_image: post.seo_image ?? "",
    author_id: post.author_id ?? fallbackAuthorId,
  };
}

function createEmptyAuthorDraft(): AuthorDraft {
  return {
    name: "",
    role: "",
    avatar_url: "/assets/brand/logo-main-dark-1024x1024.png",
    bio: "",
  };
}

function authorInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "AU"
  );
}

export function ContentStudio({
  initialPosts,
  initialAuthors,
  serviceRoleConfigured,
  initialError,
}: ContentStudioProps) {
  const [activeTab, setActiveTab] = useState<"posts" | "authors">("posts");
  const [posts, setPosts] = useState<ContentPost[]>(initialPosts);
  const [authors, setAuthors] = useState<ContentAuthor[]>(initialAuthors);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [slugLocked, setSlugLocked] = useState(false);
  const [draft, setDraft] = useState<PostDraft>(() =>
    createEmptyPostDraft(initialAuthors[0]?.id ?? ""),
  );
  const [authorDraft, setAuthorDraft] = useState<AuthorDraft>(() =>
    createEmptyAuthorDraft(),
  );
  const [isPending, startTransition] = useTransition();

  const authorMap = useMemo(
    () => new Map(authors.map((author) => [author.id, author])),
    [authors],
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusFilter !== "all" && post.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [posts, searchQuery, statusFilter]);

  const publishedCount = posts.filter(
    (post) => post.status === "published",
  ).length;
  const draftCount = posts.length - publishedCount;

  function openPostDetails(post: ContentPost) {
    setDraft(postToDraft(post, authors[0]?.id ?? ""));
    setSlugLocked(true);
    setActiveTab("posts");
    setEditorOpen(true);
  }

  function openNewPostWindow() {
    setDraft(createEmptyPostDraft(authors[0]?.id ?? ""));
    setSlugLocked(false);
    setActiveTab("posts");
    setEditorOpen(true);
  }

  function closeEditorWindow() {
    setEditorOpen(false);
  }

  function savePost(overrideStatus?: "draft" | "published") {
    const nextStatus = overrideStatus ?? draft.status;
    const tags = draft.tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const cleanedBlocks = draft.content.map((block) =>
      block.type === "list"
        ? {
            ...block,
            items: block.items.map((item) => item.trim()).filter(Boolean),
          }
        : block,
    );

    startTransition(async () => {
      const result = await upsertBlogPostAction({
        id: draft.id,
        title: draft.title,
        slug: draft.slug,
        excerpt: draft.excerpt,
        content: cleanedBlocks,
        thumbnail_url: draft.thumbnail_url,
        tags,
        reading_time: Number(draft.reading_time) || 1,
        published_at: draft.published_at_local,
        is_featured: draft.is_featured,
        status: nextStatus,
        seo_title: draft.seo_title || null,
        seo_description: draft.seo_description || null,
        seo_image: draft.seo_image || null,
        author_id: draft.author_id,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      const saved = result.data;
      setPosts((current) => {
        const normalized = current.map((post) =>
          saved.is_featured && post.id !== saved.id
            ? { ...post, is_featured: false }
            : post,
        );
        const exists = normalized.some((post) => post.id === saved.id);
        return exists
          ? normalized.map((post) => (post.id === saved.id ? saved : post))
          : [saved, ...normalized];
      });
      setDraft(postToDraft(saved, authors[0]?.id ?? ""));
      setSlugLocked(true);

      toast.success(
        saved.status === "published"
          ? "Post published and live on the website."
          : "Draft saved.",
      );
    });
  }

  function handleDeletePost() {
    if (!draft.id) return;
    const deletingId = draft.id;

    startTransition(async () => {
      const result = await deleteBlogPostAction({ id: deletingId });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setPosts((current) => current.filter((post) => post.id !== deletingId));
      setEditorOpen(false);
      toast.success("Blog post deleted.");
    });
  }

  function handleSaveAuthor() {
    startTransition(async () => {
      const result = await upsertAuthorAction({
        id: authorDraft.id,
        name: authorDraft.name,
        role: authorDraft.role,
        avatar_url: authorDraft.avatar_url,
        bio: authorDraft.bio || null,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      const saved = result.data;
      setAuthors((current) => {
        const exists = current.some((item) => item.id === saved.id);
        return exists
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...current];
      });

      if (!draft.author_id) {
        setDraft((current) => ({ ...current, author_id: saved.id }));
      }

      setAuthorDraft(createEmptyAuthorDraft());
      toast.success(`Author "${saved.name}" saved.`);
    });
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Badge variant="outline">
            <FileText aria-hidden="true" />
            Content studio
          </Badge>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Blog &amp; editorial content
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              Browse articles as cards, tap any card to open its full editor
              window, and publish updates live to Creator&apos;s World.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex gap-1 rounded-4xl border border-border bg-muted/30 p-1">
            <Button
              onClick={() => setActiveTab("posts")}
              size="sm"
              type="button"
              variant={activeTab === "posts" ? "default" : "ghost"}
            >
              <FileText aria-hidden="true" />
              Posts ({posts.length})
            </Button>
            <Button
              onClick={() => {
                setActiveTab("authors");
                setEditorOpen(false);
              }}
              size="sm"
              type="button"
              variant={activeTab === "authors" ? "default" : "ghost"}
            >
              <Users aria-hidden="true" />
              Authors ({authors.length})
            </Button>
          </div>

          <a
            className="inline-flex h-9 items-center gap-2 rounded-4xl border border-border bg-input/30 px-4 text-sm font-medium transition-colors hover:bg-input/50"
            href={`${WEB_APP_URL}/blog`}
            rel="noreferrer"
            target="_blank"
          >
            View live blog
            <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
        </div>
      </div>

      {!serviceRoleConfigured && (
        <div className="flex items-start gap-3 rounded-2xl border border-dashed border-amber-600/40 bg-amber-600/5 p-5 text-sm">
          <AlertTriangle
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
          />
          <div className="space-y-1 text-xs leading-5">
            <p className="font-medium text-foreground">
              SUPABASE_SERVICE_ROLE_KEY is missing
            </p>
            <p className="text-muted-foreground">
              Add the service-role key to your dashboard environment to read
              drafts and publish articles to Supabase.
            </p>
          </div>
        </div>
      )}

      {initialError && (
        <div className="rounded-2xl border border-dashed border-destructive/40 bg-destructive/5 p-5 text-xs text-destructive">
          {initialError}
        </div>
      )}

      {activeTab === "posts" ? (
        editorOpen ? (
          /* Content Details & Editor Window */
          <div className="space-y-6">
            <Card className="border border-dashed border-border shadow-none">
              <CardContent className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    onClick={closeEditorWindow}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <ArrowLeft aria-hidden="true" />
                    Back to articles
                  </Button>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">
                      {draft.id ? "Content details" : "New article"}
                    </span>
                    <Badge
                      className={
                        draft.status === "published"
                          ? "h-6 border-emerald-600/30 bg-emerald-600/10 px-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                          : "h-6 px-2.5 text-xs text-muted-foreground"
                      }
                      variant="outline"
                    >
                      {draft.status === "published" ? "Published" : "Draft"}
                    </Badge>
                    {draft.is_featured && (
                      <Badge className="h-6 px-2.5 text-xs" variant="outline">
                        <Star aria-hidden="true" className="size-3" />
                        Featured
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {draft.id && draft.status === "published" && draft.slug && (
                    <a
                      className="inline-flex h-8 items-center gap-1.5 rounded-4xl border border-border bg-input/30 px-3 text-xs font-medium hover:bg-input/50"
                      href={`${WEB_APP_URL}/blog/${draft.slug}`}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <Globe2 aria-hidden="true" className="size-3.5" />
                      Open live post
                    </a>
                  )}
                  <Button
                    disabled={isPending}
                    onClick={() => savePost("draft")}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {isPending ? (
                      <LoaderCircle
                        aria-hidden="true"
                        className="animate-spin"
                      />
                    ) : (
                      <Save aria-hidden="true" />
                    )}
                    Save draft
                  </Button>
                  <Button
                    disabled={isPending}
                    onClick={() => savePost("published")}
                    size="sm"
                    type="button"
                  >
                    {isPending ? (
                      <LoaderCircle
                        aria-hidden="true"
                        className="animate-spin"
                      />
                    ) : (
                      <CheckCircle2 aria-hidden="true" />
                    )}
                    Publish live
                  </Button>
                </div>
              </CardContent>
            </Card>

            {authors.length === 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-amber-600/40 bg-amber-600/5 p-4 text-xs">
                <span className="text-foreground">
                  Add at least one author before publishing so the website blog
                  can display author metadata.
                </span>
                <Button
                  onClick={() => {
                    setEditorOpen(false);
                    setActiveTab("authors");
                  }}
                  size="xs"
                  type="button"
                  variant="outline"
                >
                  <UserPlus aria-hidden="true" />
                  Add author
                </Button>
              </div>
            )}

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_360px]">
              {/* Main Writing Column */}
              <div className="space-y-6">
                <Card className="border border-dashed border-border shadow-none">
                  <CardHeader className="border-b border-dashed border-border">
                    <CardTitle>Article basics</CardTitle>
                    <CardDescription>
                      Title, URL slug, and summary shown on blog cards.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="content-title"
                      >
                        Title
                      </label>
                      <Input
                        id="content-title"
                        onChange={(event) => {
                          const title = event.target.value;
                          setDraft((current) => ({
                            ...current,
                            title,
                            slug: slugLocked
                              ? current.slug
                              : slugifyTitle(title),
                          }));
                        }}
                        placeholder="Building a fast web studio stack with Next.js"
                        value={draft.title}
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label
                          className="text-xs font-medium"
                          htmlFor="content-slug"
                        >
                          Slug
                        </label>
                        <button
                          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                          onClick={() => {
                            setSlugLocked(false);
                            setDraft((current) => ({
                              ...current,
                              slug: slugifyTitle(current.title),
                            }));
                          }}
                          type="button"
                        >
                          Sync from title
                        </button>
                      </div>
                      <Input
                        className="font-mono text-xs"
                        id="content-slug"
                        onChange={(event) => {
                          setSlugLocked(true);
                          setDraft((current) => ({
                            ...current,
                            slug: event.target.value,
                          }));
                        }}
                        placeholder="building-fast-web-studio-stack"
                        value={draft.slug}
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="content-excerpt"
                      >
                        Excerpt
                      </label>
                      <textarea
                        className="min-h-24 w-full rounded-xl border border-input bg-input/30 px-3.5 py-2.5 text-sm leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        id="content-excerpt"
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            excerpt: event.target.value,
                          }))
                        }
                        placeholder="Short summary shown on the blog index card and meta tags..."
                        value={draft.excerpt}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-dashed border-border shadow-none">
                  <CardHeader className="border-b border-dashed border-border">
                    <CardTitle>Article body</CardTitle>
                    <CardDescription>
                      Compose headings, paragraphs, code blocks, callouts, and
                      lists.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <BlockEditor
                      blocks={draft.content}
                      onChange={(blocks) =>
                        setDraft((current) => ({ ...current, content: blocks }))
                      }
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Right Publishing & Metadata Sidebar */}
              <div className="space-y-6">
                <Card className="border border-dashed border-border shadow-none">
                  <CardHeader className="border-b border-dashed border-border">
                    <CardTitle>Publishing</CardTitle>
                    <CardDescription>
                      Visibility, author attribution, and schedule.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="content-status"
                      >
                        Status
                      </label>
                      <select
                        className="h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        id="content-status"
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            status:
                              event.target.value === "published"
                                ? "published"
                                : "draft",
                          }))
                        }
                        value={draft.status}
                      >
                        <option value="draft">Draft (hidden from web)</option>
                        <option value="published">
                          Published (live on web)
                        </option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="content-author"
                      >
                        Author
                      </label>
                      <select
                        className="h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        id="content-author"
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            author_id: event.target.value,
                          }))
                        }
                        value={draft.author_id}
                      >
                        <option value="">Select an author</option>
                        {authors.map((author) => (
                          <option key={author.id} value={author.id}>
                            {author.name} ({author.role})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="content-published-at"
                      >
                        Publish timestamp
                      </label>
                      <Input
                        id="content-published-at"
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            published_at_local: event.target.value,
                          }))
                        }
                        type="datetime-local"
                        value={draft.published_at_local}
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label
                          className="text-xs font-medium"
                          htmlFor="content-reading-time"
                        >
                          Reading time (min)
                        </label>
                        <button
                          className="inline-flex items-center gap-1 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                          onClick={() =>
                            setDraft((current) => ({
                              ...current,
                              reading_time: estimateReadingTimeMinutes(
                                current.content,
                              ),
                            }))
                          }
                          type="button"
                        >
                          <Sparkles aria-hidden="true" className="size-3" />
                          Estimate
                        </button>
                      </div>
                      <Input
                        id="content-reading-time"
                        min={1}
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            reading_time: Number(event.target.value) || 1,
                          }))
                        }
                        type="number"
                        value={draft.reading_time}
                      />
                    </div>

                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-3.5 text-xs">
                      <input
                        checked={draft.is_featured}
                        className="mt-0.5"
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            is_featured: event.target.checked,
                          }))
                        }
                        type="checkbox"
                      />
                      <span className="space-y-1">
                        <span className="block text-sm font-medium">
                          Feature on blog hero
                        </span>
                        <span className="block leading-5 text-muted-foreground">
                          Replaces any previously featured article so the blog
                          highlights only one top post.
                        </span>
                      </span>
                    </label>
                  </CardContent>
                </Card>

                <Card className="border border-dashed border-border shadow-none">
                  <CardHeader className="border-b border-dashed border-border">
                    <CardTitle>Media &amp; tags</CardTitle>
                    <CardDescription>
                      Thumbnail image and topic categories.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="content-thumbnail"
                      >
                        Thumbnail image
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <Input
                            id="content-thumbnail"
                            onChange={(event) =>
                              setDraft((current) => ({
                                ...current,
                                thumbnail_url: event.target.value,
                              }))
                            }
                            placeholder="/blog/cover.png or https://..."
                            value={draft.thumbnail_url}
                          />
                        </div>
                        <ImageUploadButton
                          folder="thumbnails"
                          label="Upload"
                          onUploaded={(url) =>
                            setDraft((current) => ({
                              ...current,
                              thumbnail_url: url,
                            }))
                          }
                        />
                      </div>
                      {draft.thumbnail_url.startsWith("https://") && (
                        <div className="overflow-hidden rounded-xl border border-dashed border-border bg-muted/20">
                          <Image
                            alt="Article thumbnail preview"
                            className="aspect-video w-full object-cover"
                            height={360}
                            src={draft.thumbnail_url}
                            unoptimized
                            width={640}
                          />
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="content-tags"
                      >
                        Tags (comma separated)
                      </label>
                      <Input
                        id="content-tags"
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            tagsInput: event.target.value,
                          }))
                        }
                        placeholder="Engineering, Next.js, Design"
                        value={draft.tagsInput}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-dashed border-border shadow-none">
                  <CardHeader className="border-b border-dashed border-border">
                    <CardTitle>SEO metadata</CardTitle>
                    <CardDescription>
                      Optional overrides for search engines &amp; link previews.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="seo-title"
                      >
                        SEO title
                      </label>
                      <Input
                        id="seo-title"
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            seo_title: event.target.value,
                          }))
                        }
                        placeholder="Defaults to article title"
                        value={draft.seo_title}
                      />
                    </div>
                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="seo-image"
                      >
                        SEO image URL
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <Input
                            id="seo-image"
                            onChange={(event) =>
                              setDraft((current) => ({
                                ...current,
                                seo_image: event.target.value,
                              }))
                            }
                            placeholder="Defaults to thumbnail"
                            value={draft.seo_image}
                          />
                        </div>
                        <ImageUploadButton
                          folder="thumbnails"
                          label="Upload"
                          onUploaded={(url) =>
                            setDraft((current) => ({
                              ...current,
                              seo_image: url,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label
                        className="text-xs font-medium"
                        htmlFor="seo-description"
                      >
                        SEO description
                      </label>
                      <textarea
                        className="min-h-20 w-full rounded-xl border border-input bg-input/30 px-3.5 py-2.5 text-sm leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        id="seo-description"
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            seo_description: event.target.value,
                          }))
                        }
                        placeholder="Defaults to article excerpt"
                        value={draft.seo_description}
                      />
                    </div>
                  </CardContent>
                </Card>

                {draft.id && (
                  <Card className="border border-dashed border-destructive/40 shadow-none">
                    <CardHeader>
                      <CardTitle className="text-sm">Delete article</CardTitle>
                      <CardDescription className="text-xs">
                        Permanently remove this post from Supabase.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={
                            <Button
                              className="w-full"
                              disabled={isPending}
                              size="sm"
                              type="button"
                              variant="destructive"
                            />
                          }
                        >
                          <Trash2 aria-hidden="true" />
                          Delete article
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Delete this article?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              This permanently removes &ldquo;{draft.title}
                              &rdquo; from Supabase and takes it offline
                              immediately.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={handleDeletePost}
                              variant="destructive"
                            >
                              Delete permanently
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Normal Card Grid View */
          <div className="space-y-6">
            <Card className="border border-dashed border-border shadow-none">
              <CardContent className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-1 flex-wrap items-center gap-3">
                  <div className="relative w-full max-w-xs">
                    <Search
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      aria-label="Search articles"
                      className="pl-10"
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search title, slug, or tag..."
                      value={searchQuery}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { value: "all", label: "All", count: posts.length },
                        {
                          value: "published",
                          label: "Published",
                          count: publishedCount,
                        },
                        { value: "draft", label: "Drafts", count: draftCount },
                      ] as const
                    ).map((item) => (
                      <Button
                        key={item.value}
                        onClick={() => setStatusFilter(item.value)}
                        size="sm"
                        type="button"
                        variant={
                          statusFilter === item.value ? "default" : "outline"
                        }
                      >
                        {item.label}
                        <span className="font-mono text-xs opacity-75">
                          {item.count}
                        </span>
                      </Button>
                    ))}
                  </div>
                </div>

                <Button onClick={openNewPostWindow} size="sm" type="button">
                  <Plus aria-hidden="true" />
                  New article
                </Button>
              </CardContent>
            </Card>

            {filteredPosts.length === 0 ? (
              <Card className="border border-dashed border-border shadow-none">
                <CardContent className="flex min-h-56 flex-col items-center justify-center py-12 text-center">
                  <FileText
                    aria-hidden="true"
                    className="mb-3 size-8 text-muted-foreground"
                  />
                  <p className="text-base font-medium">
                    {posts.length === 0
                      ? "No blog articles yet"
                      : "No matching articles"}
                  </p>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    {posts.length === 0
                      ? "Create your first blog article and publish it directly to Creator's World."
                      : "Try adjusting your search query or status filter."}
                  </p>
                  <Button
                    className="mt-5"
                    onClick={openNewPostWindow}
                    size="sm"
                    type="button"
                  >
                    <Plus aria-hidden="true" />
                    Create article
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredPosts.map((post) => {
                  const author = post.author_id
                    ? authorMap.get(post.author_id)
                    : undefined;

                  return (
                    <Card
                      className="justify-between border border-dashed border-border shadow-none transition-colors hover:border-foreground/30"
                      key={post.id}
                    >
                      <button
                        className="flex flex-1 flex-col gap-4 px-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => openPostDetails(post)}
                        type="button"
                      >
                        <div className="flex w-full flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge
                              className={
                                post.status === "published"
                                  ? "h-6 border-emerald-600/30 bg-emerald-600/10 px-2.5 text-xs text-emerald-700 dark:text-emerald-300"
                                  : "h-6 px-2.5 text-xs text-muted-foreground"
                              }
                              variant="outline"
                            >
                              {post.status === "published"
                                ? "Published"
                                : "Draft"}
                            </Badge>
                            {post.is_featured && (
                              <Badge
                                className="h-6 px-2.5 text-xs"
                                variant="outline"
                              >
                                <Star
                                  aria-hidden="true"
                                  className="size-3 text-amber-500"
                                />
                                Featured
                              </Badge>
                            )}
                          </div>

                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock2 aria-hidden="true" className="size-3.5" />
                            {post.reading_time} min
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <h2 className="line-clamp-2 text-lg font-semibold leading-snug tracking-tight">
                            {post.title}
                          </h2>
                          <p className="truncate font-mono text-xs text-muted-foreground">
                            /blog/{post.slug}
                          </p>
                        </div>

                        <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                          {post.excerpt}
                        </p>

                        {post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {post.tags.slice(0, 3).map((tag) => (
                              <Badge
                                className="h-6 px-2.5 text-xs"
                                key={tag}
                                variant="outline"
                              >
                                {tag}
                              </Badge>
                            ))}
                            {post.tags.length > 3 && (
                              <Badge
                                className="h-6 px-2.5 text-xs text-muted-foreground"
                                variant="outline"
                              >
                                +{post.tags.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}
                      </button>

                      <CardFooter className="justify-between gap-3 border-t border-dashed border-border text-xs text-muted-foreground">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar className="size-6 shrink-0 border border-border">
                            {author?.avatar_url && (
                              <AvatarImage
                                alt={author.name}
                                src={author.avatar_url}
                              />
                            )}
                            <AvatarFallback className="text-[10px]">
                              {author ? authorInitials(author.name) : "?"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="truncate font-medium text-foreground">
                            {author ? author.name : "Unassigned"}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1">
                            <Calendar aria-hidden="true" className="size-3.5" />
                            {formatShortDate(post.published_at)}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {post.status === "published" && (
                            <a
                              aria-label={`View ${post.title} live`}
                              className="inline-flex h-7 items-center gap-1 rounded-4xl border border-border bg-input/30 px-2.5 text-xs font-medium text-foreground hover:bg-input/50"
                              href={`${WEB_APP_URL}/blog/${post.slug}`}
                              rel="noreferrer"
                              target="_blank"
                            >
                              Live
                              <ExternalLink
                                aria-hidden="true"
                                className="size-3"
                              />
                            </a>
                          )}
                          <Button
                            onClick={() => openPostDetails(post)}
                            size="xs"
                            type="button"
                            variant="outline"
                          >
                            Edit
                            <ArrowUpRight aria-hidden="true" />
                          </Button>
                        </div>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )
      ) : (
        /* Authors Management View */
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,420px)]">
          <Card className="border border-dashed border-border shadow-none">
            <CardHeader className="border-b border-dashed border-border">
              <CardTitle>Authors</CardTitle>
              <CardDescription>
                Tap an author card to edit their profile, or add a new author.
              </CardDescription>
              <CardAction>
                <Button
                  onClick={() => setAuthorDraft(createEmptyAuthorDraft())}
                  size="sm"
                  type="button"
                >
                  <Plus aria-hidden="true" />
                  New author
                </Button>
              </CardAction>
            </CardHeader>

            <CardContent>
              {authors.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
                  No authors yet. Add your first author profile on the right.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {authors.map((author) => (
                    <button
                      className={`flex flex-col items-start justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${
                        authorDraft.id === author.id
                          ? "border-primary bg-primary/5"
                          : "border-dashed border-border hover:bg-muted/40"
                      }`}
                      key={author.id}
                      onClick={() =>
                        setAuthorDraft({
                          id: author.id,
                          name: author.name,
                          role: author.role,
                          avatar_url: author.avatar_url,
                          bio: author.bio ?? "",
                        })
                      }
                      type="button"
                    >
                      <div className="flex w-full items-center gap-3.5">
                        <Avatar className="size-12 shrink-0 border border-border">
                          <AvatarImage
                            alt={author.name}
                            src={author.avatar_url}
                          />
                          <AvatarFallback>
                            {authorInitials(author.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 space-y-0.5">
                          <p className="truncate text-sm font-semibold">
                            {author.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {author.role}
                          </p>
                        </div>
                      </div>
                      {author.bio && (
                        <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                          {author.bio}
                        </p>
                      )}
                      <span className="text-xs font-medium text-foreground">
                        Edit author →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="h-fit border border-dashed border-border shadow-none">
            <CardHeader className="border-b border-dashed border-border">
              <CardTitle>
                {authorDraft.id ? "Edit author" : "Add author"}
              </CardTitle>
              <CardDescription>
                Saved directly to{" "}
                <code className="font-mono">public.authors</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-medium" htmlFor="author-name">
                  Name
                </label>
                <Input
                  id="author-name"
                  onChange={(event) =>
                    setAuthorDraft((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Priyanshu"
                  value={authorDraft.name}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium" htmlFor="author-role">
                  Role
                </label>
                <Input
                  id="author-role"
                  onChange={(event) =>
                    setAuthorDraft((current) => ({
                      ...current,
                      role: event.target.value,
                    }))
                  }
                  placeholder="Founder & Lead Engineer"
                  value={authorDraft.role}
                />
              </div>
              <div className="space-y-3">
                <label className="text-xs font-medium" htmlFor="author-avatar">
                  Avatar image (profile bucket)
                </label>
                <div className="flex items-center gap-3.5 rounded-xl border border-dashed border-border bg-muted/20 p-3">
                  <Avatar className="size-12 shrink-0 border border-border">
                    {authorDraft.avatar_url && (
                      <AvatarImage
                        alt={authorDraft.name || "Author avatar preview"}
                        src={authorDraft.avatar_url}
                      />
                    )}
                    <AvatarFallback>
                      {authorInitials(authorDraft.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs font-medium">
                      {authorDraft.name || "Author avatar preview"}
                    </p>
                    <p className="truncate font-mono text-[11px] text-muted-foreground">
                      {authorDraft.avatar_url || "No avatar selected"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <Input
                      id="author-avatar"
                      onChange={(event) =>
                        setAuthorDraft((current) => ({
                          ...current,
                          avatar_url: event.target.value,
                        }))
                      }
                      placeholder="/assets/brand/logo-main-dark-1024x1024.png"
                      value={authorDraft.avatar_url}
                    />
                  </div>
                  <ImageUploadButton
                    folder="authors"
                    label="Upload"
                    onUploaded={(url) =>
                      setAuthorDraft((current) => ({
                        ...current,
                        avatar_url: url,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium" htmlFor="author-bio">
                  Bio (optional)
                </label>
                <textarea
                  className="min-h-24 w-full rounded-xl border border-input bg-input/30 px-3.5 py-2.5 text-sm leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  id="author-bio"
                  onChange={(event) =>
                    setAuthorDraft((current) => ({
                      ...current,
                      bio: event.target.value,
                    }))
                  }
                  placeholder="Short author bio..."
                  value={authorDraft.bio}
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                {authorDraft.id && (
                  <Button
                    onClick={() => setAuthorDraft(createEmptyAuthorDraft())}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Cancel edit
                  </Button>
                )}
                <Button
                  disabled={isPending}
                  onClick={handleSaveAuthor}
                  size="sm"
                  type="button"
                >
                  {isPending ? (
                    <LoaderCircle aria-hidden="true" className="animate-spin" />
                  ) : (
                    <Save aria-hidden="true" />
                  )}
                  Save author
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
