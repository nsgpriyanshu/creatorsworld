"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  BLOG_STATUSES,
  LEAD_STATUSES,
  PRODUCT_ORDER_STATUSES,
} from "../lib/company-schema";
import {
  createDashboardSupabaseAdmin,
  requireStaffSession,
} from "./supabase-admin";

export type ActionResult<T = void> =
  | ([T] extends [void] ? { ok: true } : { ok: true; data: T })
  | { ok: false; error: string };

const updateOrderSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum(PRODUCT_ORDER_STATUSES),
});

const updateLeadSchema = z.object({
  leadId: z.string().uuid(),
  status: z.enum(LEAD_STATUSES),
});

const updateBlogSchema = z.object({
  blogId: z.string().uuid(),
  status: z.enum(BLOG_STATUSES),
  isFeatured: z.boolean(),
});

export async function updateProductOrderStatusAction(
  input: z.infer<typeof updateOrderSchema>,
): Promise<
  ActionResult<{ status: z.infer<typeof updateOrderSchema>["status"] }>
> {
  try {
    await requireStaffSession();

    const parsed = updateOrderSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Invalid order status update request." };
    }

    const adminClient = createDashboardSupabaseAdmin();
    if (!adminClient) {
      return {
        ok: false,
        error:
          "SUPABASE_SERVICE_ROLE_KEY is not configured for dashboard actions.",
      };
    }

    const { error } = await adminClient
      .from("product_orders")
      .update({ status: parsed.data.status })
      .eq("id", parsed.data.orderId);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/dashboard");
    return { ok: true, data: { status: parsed.data.status } };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to update product order.",
    };
  }
}

export async function updateLeadStatusAction(
  input: z.infer<typeof updateLeadSchema>,
): Promise<
  ActionResult<{ status: z.infer<typeof updateLeadSchema>["status"] }>
> {
  try {
    await requireStaffSession();

    const parsed = updateLeadSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Invalid lead status update request." };
    }

    const adminClient = createDashboardSupabaseAdmin();
    if (!adminClient) {
      return {
        ok: false,
        error:
          "SUPABASE_SERVICE_ROLE_KEY is not configured for dashboard actions.",
      };
    }

    const { error } = await adminClient
      .from("contact_submissions")
      .update({ status: parsed.data.status })
      .eq("id", parsed.data.leadId);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/dashboard");
    return { ok: true, data: { status: parsed.data.status } };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to update lead status.",
    };
  }
}

export async function updateBlogPostAction(
  input: z.infer<typeof updateBlogSchema>,
): Promise<
  ActionResult<{
    status: z.infer<typeof updateBlogSchema>["status"];
    isFeatured: boolean;
  }>
> {
  try {
    await requireStaffSession();

    const parsed = updateBlogSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Invalid blog post update request." };
    }

    const adminClient = createDashboardSupabaseAdmin();
    if (!adminClient) {
      return {
        ok: false,
        error:
          "SUPABASE_SERVICE_ROLE_KEY is not configured for dashboard actions.",
      };
    }

    const { error } = await adminClient
      .from("blogs")
      .update({
        status: parsed.data.status,
        is_featured: parsed.data.isFeatured,
        updated_at: new Date().toISOString(),
      })
      .eq("id", parsed.data.blogId);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/dashboard");
    return {
      ok: true,
      data: {
        status: parsed.data.status,
        isFeatured: parsed.data.isFeatured,
      },
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Unable to update blog post.",
    };
  }
}
