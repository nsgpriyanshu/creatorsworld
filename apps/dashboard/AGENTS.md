<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Dashboard Design Theme

Keep the dashboard visually consistent with `apps/web` while adapting its layout to admin workflows and data-dense screens.

- Use the shared design tokens and components from `@repo/ui`. Prefer semantic colors such as `background`, `foreground`, `card`, `muted`, `border`, `primary`, and `ring`; avoid hard-coded colors.
- Support light and dark themes through the shared tokens rather than separate ad hoc palettes.
- Use Geist Sans for interface text and Geist Mono sparingly for compact labels, identifiers, and technical metadata. Keep heading hierarchy clear, concise, and responsive.
- Favor clean, restrained layouts with clear spacing, responsive grids, and rounded-md bordered sections. Use subtle backgrounds and shadows for hierarchy, not decoration.
- Use dashed borders for understated dividers and section boundaries where they fit the existing web style. Keep dense tables and data views readable.
- Use shared `Badge` and `Button` components. Keep badges compact and outlined, with muted icons and gradient label text where appropriate; keep motion subtle and respect reduced-motion preferences.
- Preserve accessible contrast, visible keyboard focus, semantic headings, and keyboard-operable controls. Do not nest interactive elements.
- Before introducing a new pattern, check `apps/web` and `packages/ui` for an existing implementation to reuse.

## Changelog

- For notable user-facing changes, run `npm run changeset`, select `dashboard`, choose the appropriate version bump, and write a concise user-facing summary.
- Commit the generated `.changeset/*.md` file with the change; do not edit generated release entries in `apps/dashboard/CHANGELOG.md` manually.
- If a change affects both apps, select both `dashboard` and `web`. Website-only changes belong in `apps/web/CHANGELOG.md`.
