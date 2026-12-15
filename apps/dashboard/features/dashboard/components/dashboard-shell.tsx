"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  CreditCard,
  FileText,
  Globe2,
  Inbox,
  LayoutDashboard,
  Menu,
  Settings,
  ShoppingBag,
  UsersRound,
  X,
} from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@repo/ui/components/ui/avatar";
import { Button } from "@repo/ui/components/ui/button";
import { Separator } from "@repo/ui/components/ui/separator";
import { ThemeToggle } from "../../../components/global/theme-toggle";
import { AccountRoleBadge } from "../../accounts/components/account-role-badge";
import type { DashboardAccountType } from "../../accounts/lib/account-schema";

type DashboardShellProps = {
  children: ReactNode;
  avatarUrl?: string | null;
  email: string;
  name: string | null;
  pageTitle: string;
  role: DashboardAccountType;
};

function initials(name: string | null, email: string) {
  const label = name?.trim() || email;
  return (
    label
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "CW"
  );
}

export function DashboardShell({
  children,
  avatarUrl = null,
  email,
  name,
  pageTitle,
  role,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [currentHash, setCurrentHash] = useState("");
  const isClient = role === "client";

  useEffect(() => {
    function updateHash() {
      setCurrentHash(window.location.hash);
    }

    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, [pathname]);

  const navigation = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    ...(isClient
      ? [
          { href: "/dashboard#websites", label: "Websites", icon: Globe2 },
          { href: "/dashboard#billing", label: "Billing", icon: CreditCard },
        ]
      : [
          { href: "/dashboard#orders", label: "Orders", icon: ShoppingBag },
          { href: "/dashboard#leads", label: "Leads", icon: Inbox },
          {
            href: "/dashboard#clients",
            label: "Clients & Sites",
            icon: Globe2,
          },
          { href: "/dashboard#billing", label: "Billing", icon: CreditCard },
          { href: "/dashboard/content", label: "Content", icon: FileText },
        ]),
    ...(role === "owner"
      ? [
          {
            href: "/dashboard/team",
            label: "Accounts",
            icon: UsersRound,
          },
        ]
      : []),
    { href: "/dashboard/settings", label: "Account settings", icon: Settings },
  ];

  function renderNavigation() {
    return (
      <nav aria-label="Main navigation" className="space-y-1">
        {navigation.map(({ href, label, icon: Icon }) => {
          const [targetPath, targetHash] = href.split("#");
          const isActive = targetHash
            ? pathname === targetPath && currentHash === `#${targetHash}`
            : href === "/dashboard"
              ? pathname === href && currentHash === ""
              : pathname.startsWith(href);

          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className={`group flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              href={href}
              key={href}
              onClick={() => {
                setCurrentHash(targetHash ? `#${targetHash}` : "");
                setMobileNavOpen(false);
              }}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span className="flex-1">{label}</span>
              {isActive && (
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 opacity-70"
                />
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 text-foreground">
      {mobileNavOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMobileNavOpen(false)}
          type="button"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-dashed border-border bg-background transition-transform duration-200 md:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-dashed border-border px-5">
          <Link
            className="flex items-center gap-3"
            href="/dashboard"
            onClick={() => setMobileNavOpen(false)}
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-muted/40">
              <Image
                alt=""
                aria-hidden="true"
                className="dark:hidden"
                height={36}
                src="/assets/brand/logo-light.png"
                width={36}
              />
              <Image
                alt=""
                aria-hidden="true"
                className="hidden dark:block"
                height={36}
                src="/assets/brand/logo-dark.png"
                width={36}
              />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">
                Creator&apos;s World
              </span>
              <span className="block text-xs text-muted-foreground">
                Workspace
              </span>
            </span>
          </Link>
          <Button
            aria-label="Close navigation"
            className="md:hidden"
            onClick={() => setMobileNavOpen(false)}
            size="icon"
            type="button"
            variant="ghost"
          >
            <X aria-hidden="true" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <div className="mb-3 flex items-center justify-between px-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              WORKSPACE ROLE
            </p>
            <AccountRoleBadge role={role} />
          </div>
          {renderNavigation()}
          <Separator className="my-5 border-dashed" />
          <div className="rounded-xl border border-dashed border-border bg-muted/30 p-3">
            <p className="text-xs font-medium">Need a hand?</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Contact your Creator&apos;s World workspace administrator for
              help.
            </p>
          </div>
        </div>

        <div className="border-t border-dashed border-border p-3">
          <Link
            aria-label="Open account settings"
            className="flex min-w-0 items-center gap-3 rounded-lg p-2 transition-colors hover:bg-muted"
            href="/dashboard/settings"
          >
            <Avatar>
              {avatarUrl && (
                <AvatarImage
                  alt={`${name || "Your"} profile picture`}
                  src={avatarUrl}
                />
              )}
              <AvatarFallback>{initials(name, email)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {name || email || "Workspace user"}
              </p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
            </div>
          </Link>
        </div>
      </aside>

      <div className="min-h-screen md:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-dashed border-border bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              aria-label="Open navigation"
              className="md:hidden"
              onClick={() => setMobileNavOpen(true)}
              size="icon"
              type="button"
              variant="outline"
            >
              <Menu aria-hidden="true" />
            </Button>
            <div className="min-w-0">
              <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
                <span>Workspace</span>
                <span aria-hidden="true">/</span>
                <span className="truncate text-foreground">{pageTitle}</span>
              </div>
              <p className="truncate text-sm font-semibold sm:mt-1">
                {pageTitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
