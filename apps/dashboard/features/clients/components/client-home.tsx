import { CalendarClock, Globe2 } from "lucide-react";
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

type ClientHomeProps = {
  email: string;
  name: string | null;
};

export default function ClientHome({ email, name }: ClientHomeProps) {
  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-border pb-6">
          <div>
            <p className="text-sm font-semibold">Creator&apos;s World</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Client workspace
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </header>

        <section className="space-y-2">
          <Badge className="w-fit" variant="outline">
            Client account
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome{name ? `, ${name}` : " back"}
          </h1>
          <p className="text-sm text-muted-foreground">{email}</p>
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          <Card className="border border-dashed border-border shadow-sm">
            <CardHeader>
              <Globe2 aria-hidden="true" className="size-5 text-muted-foreground" />
              <CardTitle>Website status</CardTitle>
              <CardDescription>
                Your website projects and their latest status will appear here.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              No website has been linked to this account yet.
            </CardContent>
          </Card>

          <Card className="border border-dashed border-border shadow-sm">
            <CardHeader>
              <CalendarClock
                aria-hidden="true"
                className="size-5 text-muted-foreground"
              />
              <CardTitle>Billing dates</CardTitle>
              <CardDescription>
                Upcoming payment dates and billing details will appear here.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              No billing information is linked to this account yet.
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
