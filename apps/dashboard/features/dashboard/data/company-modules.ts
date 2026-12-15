export const WEB_APP_URL = (
  process.env.NEXT_PUBLIC_WEB_URL || "https://creatorsworld.vercel.app"
).replace(/\/+$/, "");

export type QuickSiteRoute = {
  label: string;
  description: string;
  path: string;
};

export const QUICK_SITE_ROUTES: QuickSiteRoute[] = [
  {
    label: "Live Website",
    description: "Public landing & showcase",
    path: "/",
  },
  {
    label: "Services & Pricing",
    description: "Web studio tiers & retainers",
    path: "/service/pricing",
  },
  {
    label: "Digital Products",
    description: "Storefront & checkout flows",
    path: "/product",
  },
  {
    label: "Editorial Blog",
    description: "Published articles & authors",
    path: "/blog",
  },
  {
    label: "Contact Form",
    description: "Public lead intake page",
    path: "/contact",
  },
];

export type RetainerOffer = {
  id: string;
  name: string;
  cadence: string;
  scope: string;
};

export const STUDIO_RETAINER_PLANS: RetainerOffer[] = [
  {
    id: "launch",
    name: "Launch Build",
    cadence: "One-time sprint",
    scope: "Marketing site, SEO metadata, and analytics setup",
  },
  {
    id: "growth",
    name: "Growth Retainer",
    cadence: "Monthly",
    scope: "Continuous UI/UX updates, landing pages, and speed tuning",
  },
  {
    id: "custom",
    name: "Full-Stack Product",
    cadence: "Milestone-based",
    scope: "Next.js + Supabase portals, auth, and custom billing flows",
  },
];
