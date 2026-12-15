import { z } from "zod";
import { DASHBOARD_ACCOUNT_TYPES } from "../../accounts/lib/account-schema";

export const PRODUCT_ORDER_STATUSES = [
  "awaiting_payment",
  "pending_review",
  "paid",
  "rejected",
] as const;

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "archived",
] as const;

export const BLOG_STATUSES = ["draft", "published"] as const;

export type ProductOrderStatus = (typeof PRODUCT_ORDER_STATUSES)[number];
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type BlogStatus = (typeof BLOG_STATUSES)[number];

export const productOrderRecordSchema = z.object({
  id: z.string().uuid(),
  product_slug: z.string(),
  product_title: z.string(),
  amount_inr: z.number().int().nonnegative(),
  customer_email: z.string().email(),
  payment_reference: z.string().nullable(),
  status: z.enum(PRODUCT_ORDER_STATUSES),
  created_at: z.string(),
  updated_at: z.string(),
  verified_at: z.string().nullable(),
});

export const leadRecordSchema = z.object({
  id: z.string().uuid(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  country: z.string(),
  company_size: z.string().nullable(),
  plan: z.string().nullable(),
  message: z.string(),
  status: z
    .string()
    .nullable()
    .transform((value): LeadStatus => {
      if (
        value === "contacted" ||
        value === "qualified" ||
        value === "archived"
      ) {
        return value;
      }
      return "new";
    }),
  created_at: z.string(),
});

export const authorRecordSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  role: z.string(),
  avatar_url: z.string(),
  created_at: z.string().nullable(),
});

export const blogPostRecordSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  status: z
    .string()
    .nullable()
    .transform(
      (value): BlogStatus => (value === "published" ? "published" : "draft"),
    ),
  is_featured: z
    .boolean()
    .nullable()
    .transform((value) => Boolean(value)),
  reading_time: z.number().int().nonnegative(),
  published_at: z.string(),
  updated_at: z.string().nullable(),
  created_at: z.string().nullable(),
  author_id: z.string().uuid().nullable(),
});

export const accountSummaryRecordSchema = z.object({
  user_id: z.string().uuid(),
  email: z.string().nullable(),
  full_name: z.string().nullable(),
  account_type: z.enum(DASHBOARD_ACCOUNT_TYPES),
  status: z.enum(["active", "suspended"]),
  created_at: z.string(),
  updated_at: z.string(),
});

export type ProductOrderRecord = z.infer<typeof productOrderRecordSchema>;
export type LeadRecord = z.infer<typeof leadRecordSchema>;
export type AuthorRecord = z.infer<typeof authorRecordSchema>;
export type BlogPostRecord = z.infer<typeof blogPostRecordSchema> & {
  author_name: string | null;
};
export type AccountSummaryRecord = z.infer<typeof accountSummaryRecordSchema>;

export type CompanySectionKey = "orders" | "leads" | "content" | "accounts";

export type CompanyOverviewData = {
  serviceRoleConfigured: boolean;
  errors: Partial<Record<CompanySectionKey, string>>;
  kpis: {
    verifiedRevenueInr: number;
    pendingReviewAmountInr: number;
    pendingReviewOrders: number;
    paidOrders: number;
    totalOrders: number;
    newLeads: number;
    totalLeads: number;
    activeClients: number;
    staffMembers: number;
    suspendedAccounts: number;
    totalAccounts: number;
    publishedPosts: number;
    draftPosts: number;
    authorsCount: number;
  };
  orders: ProductOrderRecord[];
  leads: LeadRecord[];
  posts: BlogPostRecord[];
  authors: AuthorRecord[];
  accounts: AccountSummaryRecord[];
};
