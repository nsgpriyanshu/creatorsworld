import { Crown, Shield, UserRound } from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import type { DashboardAccountType } from "../lib/account-schema";

type AccountRoleBadgeProps = {
  role: DashboardAccountType;
};

const roleDetails = {
  owner: {
    label: "Owner",
    Icon: Crown,
    className: "border-[#f10a0a]/25 bg-[#f10a0a]/5 text-[#f10a0a]",
  },
  admin: {
    label: "Admin",
    Icon: Shield,
    className:
      "border-blue-600/20 bg-blue-600/5 text-blue-700 dark:text-blue-300",
  },
  client: {
    label: "Client",
    Icon: UserRound,
    className:
      "border-emerald-600/20 bg-emerald-600/5 text-emerald-700 dark:text-emerald-300",
  },
} satisfies Record<
  DashboardAccountType,
  {
    label: string;
    Icon: typeof Crown;
    className: string;
  }
>;

export function AccountRoleBadge({ role }: AccountRoleBadgeProps) {
  const { label, Icon, className } = roleDetails[role];

  return (
    <Badge className={className} variant="outline">
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}
