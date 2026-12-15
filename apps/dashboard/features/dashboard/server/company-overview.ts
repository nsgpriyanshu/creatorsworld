import {
  accountSummaryRecordSchema,
  authorRecordSchema,
  blogPostRecordSchema,
  leadRecordSchema,
  productOrderRecordSchema,
  type AccountSummaryRecord,
  type AuthorRecord,
  type BlogPostRecord,
  type CompanyOverviewData,
  type LeadRecord,
  type ProductOrderRecord,
} from "../lib/company-schema";
import {
  createDashboardSupabaseAdmin,
  isServiceRoleConfigured,
} from "./supabase-admin";

const QUERY_LIMIT = 50;

export async function getCompanyOverviewData(): Promise<CompanyOverviewData> {
  const serviceRoleConfigured = isServiceRoleConfigured();
  const adminClient = createDashboardSupabaseAdmin();

  const empty: CompanyOverviewData = {
    serviceRoleConfigured,
    errors: {},
    kpis: {
      verifiedRevenueInr: 0,
      pendingReviewAmountInr: 0,
      pendingReviewOrders: 0,
      paidOrders: 0,
      totalOrders: 0,
      newLeads: 0,
      totalLeads: 0,
      activeClients: 0,
      staffMembers: 0,
      suspendedAccounts: 0,
      totalAccounts: 0,
      publishedPosts: 0,
      draftPosts: 0,
      authorsCount: 0,
    },
    orders: [],
    leads: [],
    posts: [],
    authors: [],
    accounts: [],
  };

  if (!adminClient) {
    return empty;
  }

  const [ordersRes, leadsRes, postsRes, authorsRes, accountsRes] =
    await Promise.all([
      adminClient
        .from("product_orders")
        .select(
          "id,product_slug,product_title,amount_inr,customer_email,payment_reference,status,created_at,updated_at,verified_at",
        )
        .order("created_at", { ascending: false })
        .limit(QUERY_LIMIT),
      adminClient
        .from("contact_submissions")
        .select(
          "id,first_name,last_name,email,phone,country,company_size,plan,message,status,created_at",
        )
        .order("created_at", { ascending: false })
        .limit(QUERY_LIMIT),
      adminClient
        .from("blogs")
        .select(
          "id,slug,title,status,is_featured,reading_time,published_at,updated_at,created_at,author_id",
        )
        .order("created_at", { ascending: false })
        .limit(QUERY_LIMIT),
      adminClient
        .from("authors")
        .select("id,name,role,avatar_url,created_at")
        .order("created_at", { ascending: false }),
      adminClient
        .from("dashboard_accounts")
        .select(
          "user_id,email,full_name,account_type,status,created_at,updated_at",
        )
        .order("created_at", { ascending: false })
        .limit(QUERY_LIMIT),
    ]);

  const errors: CompanyOverviewData["errors"] = {};

  let orders: ProductOrderRecord[] = [];
  if (ordersRes.error) {
    errors.orders = ordersRes.error.message;
  } else {
    const parsed = productOrderRecordSchema.array().safeParse(ordersRes.data);
    if (parsed.success) {
      orders = parsed.data;
    } else {
      errors.orders = "Unable to parse product orders.";
    }
  }

  let leads: LeadRecord[] = [];
  if (leadsRes.error) {
    errors.leads = leadsRes.error.message;
  } else {
    const parsed = leadRecordSchema.array().safeParse(leadsRes.data);
    if (parsed.success) {
      leads = parsed.data;
    } else {
      errors.leads = "Unable to parse contact submissions.";
    }
  }

  let authors: AuthorRecord[] = [];
  if (authorsRes.error) {
    errors.content = authorsRes.error.message;
  } else {
    const parsed = authorRecordSchema.array().safeParse(authorsRes.data);
    if (parsed.success) {
      authors = parsed.data;
    } else {
      errors.content = "Unable to parse authors.";
    }
  }

  const authorMap = new Map(authors.map((author) => [author.id, author.name]));

  let posts: BlogPostRecord[] = [];
  if (postsRes.error) {
    errors.content = errors.content ?? postsRes.error.message;
  } else {
    const parsed = blogPostRecordSchema.array().safeParse(postsRes.data);
    if (parsed.success) {
      posts = parsed.data.map((post) => ({
        ...post,
        author_name: post.author_id
          ? (authorMap.get(post.author_id) ?? null)
          : null,
      }));
    } else {
      errors.content = errors.content ?? "Unable to parse blog posts.";
    }
  }

  let accounts: AccountSummaryRecord[] = [];
  if (accountsRes.error) {
    errors.accounts = accountsRes.error.message;
  } else {
    const parsed = accountSummaryRecordSchema
      .array()
      .safeParse(accountsRes.data);
    if (parsed.success) {
      accounts = parsed.data;
    } else {
      errors.accounts = "Unable to parse workspace accounts.";
    }
  }

  const paidOrders = orders.filter((order) => order.status === "paid");
  const pendingReviewOrders = orders.filter(
    (order) => order.status === "pending_review",
  );

  return {
    serviceRoleConfigured,
    errors,
    kpis: {
      verifiedRevenueInr: paidOrders.reduce(
        (total, order) => total + order.amount_inr,
        0,
      ),
      pendingReviewAmountInr: pendingReviewOrders.reduce(
        (total, order) => total + order.amount_inr,
        0,
      ),
      pendingReviewOrders: pendingReviewOrders.length,
      paidOrders: paidOrders.length,
      totalOrders: orders.length,
      newLeads: leads.filter((lead) => lead.status === "new").length,
      totalLeads: leads.length,
      activeClients: accounts.filter(
        (acc) => acc.account_type === "client" && acc.status === "active",
      ).length,
      staffMembers: accounts.filter(
        (acc) =>
          (acc.account_type === "owner" || acc.account_type === "admin") &&
          acc.status === "active",
      ).length,
      suspendedAccounts: accounts.filter((acc) => acc.status === "suspended")
        .length,
      totalAccounts: accounts.length,
      publishedPosts: posts.filter((post) => post.status === "published")
        .length,
      draftPosts: posts.filter((post) => post.status === "draft").length,
      authorsCount: authors.length,
    },
    orders,
    leads,
    posts,
    authors,
    accounts,
  };
}
