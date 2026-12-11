import { ShieldAlert } from "lucide-react";
import { Badge } from "@repo/ui/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/ui/card";
import { SignOutButton } from "./sign-out-button";

export function AccessDenied() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <Card className="w-full max-w-lg border border-dashed border-border shadow-sm">
        <CardHeader className="gap-4">
          <Badge className="w-fit" variant="outline">
            <ShieldAlert aria-hidden="true" />
            Dashboard access
          </Badge>
          <div className="space-y-2">
            <CardTitle className="font-sans text-2xl font-semibold tracking-tight">
              Access unavailable
            </CardTitle>
            <CardDescription className="leading-6">
              Your account is not active for this dashboard. If you believe
              this is a mistake, contact the workspace owner.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="border-t border-dashed border-border pt-5">
          <SignOutButton />
        </CardContent>
      </Card>
    </main>
  );
}
