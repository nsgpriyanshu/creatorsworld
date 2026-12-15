import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  createDashboardSupabaseAdmin,
  requireStaffSession,
} from "../../../../features/dashboard/server/supabase-admin";

const BLOG_THUMBNAIL_BUCKET = "thumbnail";
const AUTHOR_PROFILE_BUCKET = "profile";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export async function POST(request: NextRequest) {
  try {
    await requireStaffSession();
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unauthorized upload.",
      },
      { status: 403 },
    );
  }

  const adminClient = createDashboardSupabaseAdmin();
  if (!adminClient) {
    return NextResponse.json(
      { message: "SUPABASE_SERVICE_ROLE_KEY is not configured." },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { message: "Invalid upload payload." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { message: "Choose an image file to upload." },
      { status: 400 },
    );
  }

  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    return NextResponse.json(
      { message: "Use a JPEG, PNG, WebP, AVIF, or GIF image." },
      { status: 400 },
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
    return NextResponse.json(
      { message: "Images must be 5 MB or smaller." },
      { status: 400 },
    );
  }

  const rawFolder = formData.get("folder");
  const folder =
    rawFolder === "authors" ||
    rawFolder === "thumbnails" ||
    rawFolder === "inline"
      ? rawFolder
      : "inline";

  const targetBucket =
    folder === "authors" ? AUTHOR_PROFILE_BUCKET : BLOG_THUMBNAIL_BUCKET;

  const { data: existingBucket } =
    await adminClient.storage.getBucket(targetBucket);
  if (!existingBucket) {
    const { error: createError } = await adminClient.storage.createBucket(
      targetBucket,
      {
        public: true,
        fileSizeLimit: MAX_IMAGE_SIZE,
        allowedMimeTypes: Object.keys(ALLOWED_TYPES),
      },
    );
    if (createError && !createError.message.toLowerCase().includes("already")) {
      return NextResponse.json(
        {
          message: `Unable to initialize media bucket: ${createError.message}`,
        },
        { status: 500 },
      );
    }
  }

  const filePath = `${folder}/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await adminClient.storage
    .from(targetBucket)
    .upload(filePath, buffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { message: `Upload failed: ${uploadError.message}` },
      { status: 500 },
    );
  }

  const {
    data: { publicUrl },
  } = adminClient.storage.from(targetBucket).getPublicUrl(filePath);

  return NextResponse.json({ url: publicUrl }, { status: 201 });
}
