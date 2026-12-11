# Dashboard Architecture

## Architecture Goals

- Keep the dashboard as a feature-oriented Next.js application.
- Keep App Router files focused on route definitions, metadata, and composition.
- Keep dashboard-specific UI and behavior inside its owning feature.
- Reuse shared UI, styling tokens, and tooling from the workspace.
- Avoid premature abstractions; add feature subdirectories only as the feature needs them.

## Application Structure

```text
apps/dashboard/
  app/                         # Routes, root layout, global styles, metadata
  features/
    dashboard/
      components/              # Dashboard route sections and UI
      data/                    # Dashboard-owned static/configuration data
      hooks/                   # Dashboard-owned client hooks
      server/                  # Dashboard-only server access and queries
  public/
    icons/                     # App-specific copies of shared brand icons
```

Only create `data/`, `hooks/`, or `server/` when there is code to place there.

## Ownership and Imports

- `app/` owns URL structure and route-level composition. Keep route pages thin; they should import feature components rather than contain full page implementations.
- `features/<feature>/` owns domain-specific components, data, hooks, and server operations. A feature should not import another feature's internals.
- `packages/ui` owns reusable primitives and design tokens shared by workspace apps. Import components from `@repo/ui/components/*` and shared styles from `@repo/ui/globals.css`.
- Keep app-wide configuration and layout in `app/`. Add `components/global/` only for UI genuinely shared across dashboard features.
- Keep server-only dependencies and secrets in server modules; do not expose them to client components.

## Rendering and Data Flow

- Prefer Server Components by default. Add `"use client"` only where browser state, event handlers, or browser-only APIs are required.
- Keep client boundaries small and pass serializable data across server/client boundaries.
- Validate external inputs at route and data boundaries. Surface errors explicitly; do not return success-shaped fallbacks.
- Keep data separate from presentation when it is reusable or has domain meaning.

## UI and Brand

- Follow the design system in `apps/dashboard/AGENTS.md` and the shared styles in `packages/ui`.
- Use semantic theme tokens and shared UI primitives rather than one-off colors or duplicate components.
- The dashboard owns its static favicon paths under `public/icons`; these are copied from the Web app's branded light/dark icon assets.

## Verification

For meaningful dashboard changes, run:

- `npm run lint --workspace apps/dashboard`
- `npm run check-types --workspace apps/dashboard`
- `npm run build --workspace apps/dashboard`

Add focused tests for new behavior where the feature has testable logic.
