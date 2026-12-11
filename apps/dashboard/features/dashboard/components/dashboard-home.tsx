import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { SignOutButton } from "../../auth/components/sign-out-button";
import { ThemeToggle } from "../../../components/global/theme-toggle";

type DashboardHomeProps = {
  email: string;
  name: string | null;
};

export default function DashboardHome({ email, name }: DashboardHomeProps) {
  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-border pb-6">
          <div>
            <p className="text-sm font-semibold">Creator&apos;s World</p>
            <p className="mt-1 text-sm text-muted-foreground">Dashboard</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </header>

        <Card className="border border-border/70 shadow-sm">
          <CardHeader>
            <Badge className="w-fit" variant="outline">
              Workspace connected
            </Badge>
            <CardTitle className="font-sans text-3xl font-semibold tracking-tight">
              Welcome{name ? `, ${name}` : " back"}
            </CardTitle>
            <CardDescription>
              You&apos;re signed in and ready to continue.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{email}</p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
