"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  ArrowUpRight,
  BookOpenText,
  ExternalLink,
  FileText,
  LoaderCircle,
  Star,
  UserCheck,
} from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { toast } from "@repo/ui/components/ui/sonner";
import { WEB_APP_URL } from "../data/company-modules";
import type {
  AuthorRecord,
  BlogPostRecord,
  BlogStatus,
} from "../lib/company-schema";
import { formatShortDate } from "../lib/formatters";
import { updateBlogPostAction } from "../server/company-actions";

type ContentManagerProps = {
  initialPosts: BlogPostRecord[];
  authors: AuthorRecord[];
  errorMessage?: string;
};

export function ContentManager({
  initialPosts,
  authors,
  errorMessage,
}: ContentManagerProps) {
  const [posts, setPosts] = useState(initialPosts);
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const publishedCount = posts.filter(
    (post) => post.status === "published",
  ).length;
  const draftCount = posts.length - publishedCount;
  const featuredCount = posts.filter((post) => post.is_featured).length;

  function handlePostUpdate(
    blogId: string,
    status: BlogStatus,
    isFeatured: boolean,
  ) {
    setActivePostId(blogId);
    startTransition(async () => {
      const result = await updateBlogPostAction({
        blogId,
        status,
        isFeatured,
      });
      setActivePostId(null);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      setPosts((current) =>
        current.map((post) =>
          post.id === blogId
            ? {
                ...post,
                status: result.data.status,
                is_featured: result.data.isFeatured,
              }
            : post,
        ),
      );
      toast.success("Article settings updated.");
    });
  }

  return (
    <Card
      className="border border-dashed border-border shadow-none"
      id="content"
    >
      <CardHeader className="border-b border-dashed border-border">
        <div className="flex items-center gap-2">
          <FileText
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
          <CardTitle>Blog posts &amp; authors</CardTitle>
        </div>
        <CardDescription>
          Manage editorial publishing status and featured articles on your
          website.
        </CardDescription>
        <CardAction>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline">{publishedCount} live</Badge>
            <Badge variant="outline">{draftCount} drafts</Badge>
            <Link
              className="inline-flex h-7 items-center gap-1 rounded-4xl border border-border bg-input/30 px-3 text-xs font-medium transition-colors hover:bg-input/50"
              href="/dashboard/content"
            >
              Content Studio
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-5">
        {errorMessage ? (
          <div className="rounded-xl border border-dashed border-destructive/40 bg-destructive/5 p-4 text-xs text-destructive">
            Unable to load blog content: {errorMessage}
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-dashed border-border bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Published posts</p>
                <p className="mt-1 font-mono text-xl font-semibold">
                  {publishedCount}
                </p>
              </div>
              <div className="rounded-xl border border-dashed border-border bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Featured picks</p>
                <p className="mt-1 font-mono text-xl font-semibold">
                  {featuredCount}
                </p>
              </div>
              <div className="rounded-xl border border-dashed border-border bg-muted/20 p-3">
                <p className="text-xs text-muted-foreground">Active authors</p>
                <p className="mt-1 font-mono text-xl font-semibold">
                  {authors.length}
                </p>
              </div>
            </div>

            {posts.length === 0 ? (
              <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 py-8 text-center">
                <BookOpenText
                  aria-hidden="true"
                  className="mb-2 size-5 text-muted-foreground"
                />
                <p className="text-sm font-medium">No blog posts yet</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Articles stored in your Supabase blogs table will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-dashed divide-border rounded-xl border border-dashed border-border">
                {posts.slice(0, 6).map((post) => {
                  const isUpdating = isPending && activePostId === post.id;
                  const nextStatus: BlogStatus =
                    post.status === "published" ? "draft" : "published";

                  return (
                    <div
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                      key={post.id}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-medium">
                            {post.title}
                          </p>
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
                              <Star aria-hidden="true" className="size-3" />
                              Featured
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="font-mono">/blog/{post.slug}</span>
                          {post.author_name && (
                            <span>By {post.author_name}</span>
                          )}
                          <span>{post.reading_time} min read</span>
                          <span>{formatShortDate(post.published_at)}</span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button
                          disabled={isUpdating}
                          onClick={() =>
                            handlePostUpdate(
                              post.id,
                              nextStatus,
                              post.is_featured,
                            )
                          }
                          size="xs"
                          type="button"
                          variant="outline"
                        >
                          {isUpdating && (
                            <LoaderCircle
                              aria-hidden="true"
                              className="animate-spin"
                            />
                          )}
                          {post.status === "published"
                            ? "Move to draft"
                            : "Publish"}
                        </Button>
                        <Button
                          disabled={isUpdating}
                          onClick={() =>
                            handlePostUpdate(
                              post.id,
                              post.status,
                              !post.is_featured,
                            )
                          }
                          size="xs"
                          type="button"
                          variant={post.is_featured ? "default" : "outline"}
                        >
                          <Star aria-hidden="true" />
                          {post.is_featured ? "Unfeature" : "Feature"}
                        </Button>
                        {post.status === "published" && (
                          <a
                            aria-label={`View ${post.title} on live site`}
                            className="inline-flex h-6 items-center gap-1 rounded-4xl border border-border bg-input/30 px-2.5 text-xs font-medium hover:bg-input/50"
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
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {authors.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <UserCheck aria-hidden="true" className="size-3.5" />
                  Authors:
                </span>
                {authors.map((author) => (
                  <Badge
                    className="h-6 px-2.5 text-xs"
                    key={author.id}
                    variant="outline"
                  >
                    {author.name} · {author.role}
                  </Badge>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
