import type { Metadata } from "next";

import PricingComparison from "../../../features/service/components/pricing-comparison";
import { createMetadata } from "../../../utils/metadata";

export const metadata: Metadata = createMetadata({
  title: "Service Pricing | Creator's World",
  description:
    "Compare Web Development and Web Care plans, features, and pricing.",
  path: "/service/pricing",
  keywords: [
    "web development pricing",
    "website packages",
    "Base plan",
    "Pro plan",
    "Pro Max plan",
    "website maintenance plans",
    "technical support plans",
  ],
});

export default function ServicePricingPage() {
  return (
    <div className="relative flex w-full flex-col overflow-x-hidden">
      <PricingComparison />
    </div>
  );
}
