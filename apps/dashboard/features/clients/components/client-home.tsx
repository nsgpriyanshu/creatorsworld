import {
  ArrowUpRight,
  CalendarClock,
  CircleHelp,
  CreditCard,
  Globe2,
} from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";

type ClientHomeProps = {
  email: string;
  name: string | null;
};

export default function ClientHome({ email, name }: ClientHomeProps) {
  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Badge variant="outline">
            <Globe2 aria-hidden="true" />
            Client workspace
          </Badge>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              Welcome{name ? `, ${name}` : " back"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your websites, project updates, and billing in one place.
            </p>
          </div>
        </div>
        <Badge className="max-w-full truncate" variant="outline">
          {email}
        </Badge>
      </section>

      <section
        aria-label="Client workspace summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        <Card
          className="border border-dashed border-border shadow-none"
          id="websites"
        >
          <CardHeader>
            <CardDescription>Website projects</CardDescription>
            <CardTitle className="text-2xl">No projects yet</CardTitle>
            <CardAction>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <Globe2
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </span>
            </CardAction>
          </CardHeader>
          <CardContent className="border-t border-dashed border-border pt-4 text-xs leading-5 text-muted-foreground">
            Websites linked to your account and their latest status will appear
            here.
          </CardContent>
        </Card>

        <Card
          className="border border-dashed border-border shadow-none"
          id="billing"
        >
          <CardHeader>
            <CardDescription>Billing</CardDescription>
            <CardTitle className="text-2xl">No invoices yet</CardTitle>
            <CardAction>
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <CreditCard
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </span>
            </CardAction>
          </CardHeader>
          <CardContent className="border-t border-dashed border-border pt-4 text-xs leading-5 text-muted-foreground">
            Invoice status and upcoming billing dates will appear here when
            available.
          </CardContent>
        </Card>

        <Card className="border border-dashed border-border shadow-none sm:col-span-2 xl:col-span-1">
          <CardHeader>
            <CardDescription>Account</CardDescription>
            <CardTitle className="text-2xl">Active</CardTitle>
            <CardAction>
              <Badge variant="outline">Client</Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="border-t border-dashed border-border pt-4 text-xs leading-5 text-muted-foreground">
            Your account is ready. Contact your Creator&apos;s World team if you
            need help linking a project.
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardTitle>Project updates</CardTitle>
            <CardDescription>
              Important updates from your team will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 text-center">
              <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-background ring-1 ring-border">
                <CircleHelp
                  aria-hidden="true"
                  className="size-5 text-muted-foreground"
                />
              </span>
              <p className="text-sm font-medium">No updates yet</p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                When your project has a status update, it will be shared here.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-dashed border-border shadow-none">
          <CardHeader>
            <CardTitle>Billing schedule</CardTitle>
            <CardDescription>
              Keep track of upcoming and completed payments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-start gap-3 rounded-xl border border-dashed border-border p-4">
              <CalendarClock
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              <p className="text-xs leading-5 text-muted-foreground">
                Payment dates will show here when billing details are linked to
                your account.
              </p>
              <ArrowUpRight
                aria-hidden="true"
                className="ml-auto size-4 shrink-0 text-muted-foreground"
              />
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
