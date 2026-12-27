# ABMEX

Organization-wide UI, themes and motion, extracted from Merlyn.

## Migration status

This repository is an **unpublished integration candidate**. It combines the
Merlyn theme-editor lane, six tab-family commits and the captured adagio 0.6.4
working tree. Existing consumers have not been migrated yet.

The approved specification lives in the sole knowledge base:
`projects/design-system/plans/abmex-standalone-ui-migration-2026-10-06`.
The accompanying session prompt is
`projects/design-system/plans/abmex-opus-55-session-2026-10-06`.

## Development

Use pnpm and the repository lockfile. `pnpm check` runs package type checks,
builds and the component regression suite. CSS generation also runs its contrast
gate; failures must prevent release.

No app data store, extension runtime or networking belongs in reusable UI.
Consumer entrypoints own those connections.

## Storybook

`apps/storybook` (private, never published) shows Adobe's React Aria starter
kits under the system's tokens next to every `@abmex/ui` component and hook.
Addresses live in `apps/storybook/.env`.

- `pnpm storybook`: dev server on `0.0.0.0:43188`.
- `pnpm build-storybook`: static site in `apps/storybook/storybook-static`.
- LAN copy on adagio, `http://adagio.local:43189`: build the static site, then
  `docker --context adagio-ssh compose up -d --build` in `apps/storybook`.

Component stories sit beside their component as `<Name>.stories.tsx` and are
excluded from the package build; they use token styles only, never Tailwind
classes, so the published stylesheet does not change.

## Demos and ports

Two Vite pages show `@abmex/ui` outside Storybook. Address, port and allowed
host names live in each folder's `.env`; Vite answers 403 to any other name.

- `packages/ui/demo`: port 43187, started with
  `pnpm --filter @abmex/ui exec vite --config demo/vite.config.ts`.
- `packages/ui/demo-sidebar`: port 43829, started with `pnpm demo:sidebar`.

Every port this repository uses is registered in the organization's port
registry, kb `reference/organization-port-map`. Before you add or change one,
follow kb `protocols/Organization Port Registration Protocol`.

## Provenance

`docs/provenance/source-artifacts.json` identifies original source commits and
captured artifacts by SHA-256. `filtered-commit-map.txt` maps original commits to
package-only history; filtered hashes are not original commit hashes.
`test-sources.json` identifies copied regression tests.

Original repositories and dirty worktrees are preserved. The captured adagio
tarball is evidence of what mdeditor consumed, not proof that every dirty source
file was part of that artifact.

## Native compatibility

Merlyn requires iOS 15 and macOS 12. Keep those deployment floors for ABMEX.
Its current host uses WKWebView; extraction does not require rewriting that host.
The separate VoiceCommand SwiftUI package is a native proof consumer with newer
deployment targets. Newer platform APIs in shared components need fallbacks.

## Release gates

Publish tested immutable tarballs from a release trunk under `latest` (`docs/protocols/RELEASE_PROTOCOL.md`), themes before UI. Verify registry
installs before updating consumers. Preserve each consumer's prior artifact,
lockfile and state fixtures, and test rollback before removing copied source.
Do not promote a partially published candidate or merge paused upstream PRs.
