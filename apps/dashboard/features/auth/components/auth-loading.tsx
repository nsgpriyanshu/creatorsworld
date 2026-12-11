import { LoaderCircle, Sparkles } from "lucide-react";

export function AuthLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Checking your session"
      className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-5 py-4 shadow-sm">
        <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Sparkles aria-hidden="true" className="size-4" />
        </span>
        <span className="text-sm text-muted-foreground">
          Checking your workspace...
        </span>
        <LoaderCircle
          aria-hidden="true"
          className="size-4 animate-spin text-muted-foreground"
        />
      </div>
    </main>
  );
}
