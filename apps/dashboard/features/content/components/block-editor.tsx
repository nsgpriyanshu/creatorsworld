"use client";

import Image from "next/image";
import { useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Code2,
  Heading2,
  Image as ImageIcon,
  Link2,
  List,
  Pilcrow,
  Quote,
  Trash2,
} from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import { Button } from "@repo/ui/components/ui/button";
import { Input } from "@repo/ui/components/ui/input";
import { z } from "zod";
import { blogBlockSchema, type BlogBlock } from "../lib/content-schema";
import { ImageUploadButton } from "./image-upload-button";

type BlockEditorProps = {
  blocks: BlogBlock[];
  onChange: (blocks: BlogBlock[]) => void;
};

function createEmptyBlock(type: BlogBlock["type"]): BlogBlock {
  switch (type) {
    case "heading":
      return { type: "heading", level: 2, text: "" };
    case "paragraph":
      return { type: "paragraph", text: "" };
    case "image":
      return { type: "image", src: "", alt: "" };
    case "code":
      return { type: "code", language: "typescript", code: "" };
    case "quote":
      return { type: "quote", text: "" };
    case "link":
      return { type: "link", text: "", href: "https://" };
    case "list":
      return { type: "list", items: [""], ordered: false };
    case "callout":
      return { type: "callout", text: "", variant: "info" };
  }
}

const BLOCK_BUTTONS: {
  type: BlogBlock["type"];
  label: string;
  icon: typeof Pilcrow;
}[] = [
  { type: "paragraph", label: "Paragraph", icon: Pilcrow },
  { type: "heading", label: "Heading", icon: Heading2 },
  { type: "list", label: "List", icon: List },
  { type: "code", label: "Code", icon: Code2 },
  { type: "image", label: "Image", icon: ImageIcon },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "callout", label: "Callout", icon: AlertCircle },
  { type: "link", label: "Link", icon: Link2 },
];

export function BlockEditor({ blocks, onChange }: BlockEditorProps) {
  const [jsonMode, setJsonMode] = useState(false);
  const [jsonDraft, setJsonDraft] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);

  function addBlock(type: BlogBlock["type"]) {
    onChange([...blocks, createEmptyBlock(type)]);
  }

  function updateBlock(index: number, nextBlock: BlogBlock) {
    onChange(blocks.map((block, idx) => (idx === index ? nextBlock : block)));
  }

  function removeBlock(index: number) {
    onChange(blocks.filter((_, idx) => idx !== index));
  }

  function moveBlock(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= blocks.length) return;
    const copy = [...blocks];
    const current = copy[index];
    const target = copy[targetIndex];
    if (!current || !target) return;
    copy[index] = target;
    copy[targetIndex] = current;
    onChange(copy);
  }

  function toggleJsonMode() {
    if (!jsonMode) {
      setJsonDraft(JSON.stringify(blocks, null, 2));
      setJsonError(null);
      setJsonMode(true);
      return;
    }

    try {
      const parsedRaw = JSON.parse(jsonDraft) as unknown;
      const parsed = z.array(blogBlockSchema).safeParse(parsedRaw);
      if (!parsed.success) {
        setJsonError(
          parsed.error.issues[0]?.message ?? "Invalid blog block JSON format.",
        );
        return;
      }
      onChange(parsed.data);
      setJsonError(null);
      setJsonMode(false);
    } catch {
      setJsonError("Invalid JSON syntax.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {blocks.length} {blocks.length === 1 ? "block" : "blocks"} · Rendered
          directly in the website article view.
        </p>
        <Button
          onClick={toggleJsonMode}
          size="sm"
          type="button"
          variant="outline"
        >
          <Code2 aria-hidden="true" />
          {jsonMode ? "Visual editor" : "Raw JSON"}
        </Button>
      </div>

      {jsonMode ? (
        <div className="space-y-2.5">
          <textarea
            aria-label="Raw blog content JSON"
            className="min-h-80 w-full rounded-xl border border-input bg-input/20 p-4 font-mono text-xs leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            onChange={(event) => setJsonDraft(event.target.value)}
            value={jsonDraft}
          />
          {jsonError && <p className="text-xs text-destructive">{jsonError}</p>}
          <p className="text-xs text-muted-foreground">
            Click &ldquo;Visual editor&rdquo; to apply and validate your JSON
            changes.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {blocks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
                No content blocks yet. Choose a block type below to start
                writing.
              </div>
            ) : (
              blocks.map((block, index) => (
                <div
                  className="space-y-3 rounded-xl border border-dashed border-border bg-muted/15 p-4"
                  key={`${block.type}-${index}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge
                        className="h-6 px-2.5 font-mono text-[11px] uppercase"
                        variant="outline"
                      >
                        {block.type}
                      </Badge>
                      <span className="font-mono text-xs text-muted-foreground">
                        Block {index + 1}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        aria-label={`Move block ${index + 1} up`}
                        disabled={index === 0}
                        onClick={() => moveBlock(index, -1)}
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                      >
                        <ArrowUp aria-hidden="true" />
                      </Button>
                      <Button
                        aria-label={`Move block ${index + 1} down`}
                        disabled={index === blocks.length - 1}
                        onClick={() => moveBlock(index, 1)}
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                      >
                        <ArrowDown aria-hidden="true" />
                      </Button>
                      <Button
                        aria-label={`Remove block ${index + 1}`}
                        onClick={() => removeBlock(index)}
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                      >
                        <Trash2
                          aria-hidden="true"
                          className="text-destructive"
                        />
                      </Button>
                    </div>
                  </div>

                  {block.type === "paragraph" && (
                    <textarea
                      aria-label={`Paragraph ${index + 1}`}
                      className="min-h-28 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      onChange={(event) =>
                        updateBlock(index, {
                          ...block,
                          text: event.target.value,
                        })
                      }
                      placeholder="Write paragraph text..."
                      value={block.text}
                    />
                  )}

                  {block.type === "heading" && (
                    <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
                      <select
                        aria-label={`Heading level for block ${index + 1}`}
                        className="h-9 rounded-4xl border border-input bg-background px-3 text-xs"
                        onChange={(event) => {
                          const level = Number(event.target.value);
                          if (
                            level === 1 ||
                            level === 2 ||
                            level === 3 ||
                            level === 4
                          ) {
                            updateBlock(index, { ...block, level });
                          }
                        }}
                        value={block.level}
                      >
                        <option value={1}>H1</option>
                        <option value={2}>H2</option>
                        <option value={3}>H3</option>
                        <option value={4}>H4</option>
                      </select>
                      <Input
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            text: event.target.value,
                          })
                        }
                        placeholder="Heading text..."
                        value={block.text}
                      />
                    </div>
                  )}

                  {block.type === "image" && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="min-w-0 flex-1">
                          <Input
                            onChange={(event) =>
                              updateBlock(index, {
                                ...block,
                                src: event.target.value,
                              })
                            }
                            placeholder="Image URL or /assets/..."
                            value={block.src}
                          />
                        </div>
                        <ImageUploadButton
                          folder="inline"
                          label="Upload"
                          onUploaded={(url) =>
                            updateBlock(index, { ...block, src: url })
                          }
                        />
                      </div>
                      <Input
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            alt: event.target.value,
                          })
                        }
                        placeholder="Alt / caption (optional)"
                        value={block.alt ?? ""}
                      />
                      {block.src.startsWith("https://") && (
                        <div className="overflow-hidden rounded-xl border border-dashed border-border bg-muted/20">
                          <Image
                            alt={block.alt || "Uploaded block preview"}
                            className="max-h-48 w-full object-cover"
                            height={360}
                            src={block.src}
                            unoptimized
                            width={640}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {block.type === "code" && (
                    <div className="space-y-3">
                      <Input
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            language: event.target.value,
                          })
                        }
                        placeholder="Language (e.g. typescript, bash, sql)"
                        value={block.language}
                      />
                      <textarea
                        aria-label={`Code snippet ${index + 1}`}
                        className="min-h-32 w-full rounded-xl border border-input bg-background p-3.5 font-mono text-xs leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            code: event.target.value,
                          })
                        }
                        placeholder="Paste code..."
                        value={block.code}
                      />
                    </div>
                  )}

                  {block.type === "quote" && (
                    <textarea
                      aria-label={`Quote ${index + 1}`}
                      className="min-h-24 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm italic leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      onChange={(event) =>
                        updateBlock(index, {
                          ...block,
                          text: event.target.value,
                        })
                      }
                      placeholder="Quote text..."
                      value={block.text}
                    />
                  )}

                  {block.type === "link" && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            text: event.target.value,
                          })
                        }
                        placeholder="Link label"
                        value={block.text}
                      />
                      <Input
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            href: event.target.value,
                          })
                        }
                        placeholder="https://..."
                        value={block.href}
                      />
                    </div>
                  )}

                  {block.type === "list" && (
                    <div className="space-y-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                        <input
                          checked={Boolean(block.ordered)}
                          onChange={(event) =>
                            updateBlock(index, {
                              ...block,
                              ordered: event.target.checked,
                            })
                          }
                          type="checkbox"
                        />
                        Numbered list
                      </label>
                      <textarea
                        aria-label={`List items ${index + 1}`}
                        className="min-h-28 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            items: event.target.value.split("\n"),
                          })
                        }
                        placeholder="One list item per line..."
                        value={block.items.join("\n")}
                      />
                    </div>
                  )}

                  {block.type === "callout" && (
                    <div className="space-y-3">
                      <select
                        aria-label={`Callout variant ${index + 1}`}
                        className="h-9 rounded-4xl border border-input bg-background px-3 text-xs"
                        onChange={(event) => {
                          const variant = event.target.value;
                          if (
                            variant === "info" ||
                            variant === "warning" ||
                            variant === "success" ||
                            variant === "error"
                          ) {
                            updateBlock(index, { ...block, variant });
                          }
                        }}
                        value={block.variant}
                      >
                        <option value="info">Info</option>
                        <option value="warning">Warning</option>
                        <option value="success">Success</option>
                        <option value="error">Error</option>
                      </select>
                      <textarea
                        aria-label={`Callout text ${index + 1}`}
                        className="min-h-24 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm leading-6 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        onChange={(event) =>
                          updateBlock(index, {
                            ...block,
                            text: event.target.value,
                          })
                        }
                        placeholder="Callout message..."
                        value={block.text}
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2 rounded-xl border border-dashed border-border bg-muted/20 p-3">
            {BLOCK_BUTTONS.map(({ type, label, icon: Icon }) => (
              <Button
                key={type}
                onClick={() => addBlock(type)}
                size="sm"
                type="button"
                variant="outline"
              >
                <Icon aria-hidden="true" />+ {label}
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
