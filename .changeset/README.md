# Changesets

Run `npm run changeset` for each notable app change. Select `web`, `dashboard`, or both, choose the appropriate version bump, and write a short user-facing summary. Commit the generated changeset file with the change.

When changesets reach `main`, the release workflow opens or updates a version pull request. Merging that PR updates the selected app package versions and app changelogs. The apps are private and are not published to npm.

Use patch for fixes and small non-breaking changes, minor for backwards-compatible features, and major for breaking changes. Changes that affect both apps should include both packages.
