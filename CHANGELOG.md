# Changelog

Append-only, newest last. Format and rules: kb `protocols/release/protocol-org-wide-branch-and-version-policy-development-and-main` (effective 2026-12-19). History before that date lives in `packages/ui/CHANGELOG.md`.

## Task: refactor/ai-generic-parts-to-ui-v2 — generic parts move from `@abmex/ai` to `@abmex/ui-v2`

Owner rule 2026-12-21: `@abmex/ai` holds the AI components and AI primitives; `@abmex/ui-v2` holds the general base and primitive UI components. Phase E had inlined generic parts in ai (settings layout, segmented control, secret input, corner remove button, danger button styling, a dozen glyphs); they move to ui-v2 or are replaced by existing ui-v2 parts.

Release 0.0.32 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep (ui-v2 gains Button `danger`, `Glyph`, `SecretField`, `RemoveButton`); `@abmex/ai` 0.0.4 (`CornerRemoveButton` removed; settings panels on ui-v2 parts).

## Task: docs/ai-consumer-setup — `@abmex/ai/components` consumer setup that works under pnpm

A fresh `pnpm add @abmex/ai` does not put `@abmex/ui-v2` or `@abmex/themes` in the top-level `node_modules`, so the README's `@source` and `@import` lines failed. The README now installs all three and was checked against the published 0.0.2.

Release 0.0.27 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep, no code change; `@abmex/ai` 0.0.3 (README only).

## Task: chore/version-reslot-and-protocol-migration — one-time version re-slot and migration to the org git workflow SSoT

One-time version re-slot, owner decision 2026-12-19: every npm version moves down one slot, `X.Y.Z` → `0.X.Y`, so old merge bumps (MINOR) become patches and the old promotion (MAJOR) becomes a minor release.

| Package | Old | New | npm action |
|---|---|---|---|
| `@abmex/themes`, `@abmex/ui` | `1.0.0` | (`0.1.0`) | drop: unpublish `1.0.0`, not republished; `0.1.0` is left for the next promotion |
| `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` | `0.19.0` | `0.0.19` | republish `0.0.19` in lockstep from release commit `854d244` with ui-v2 depending on themes `workspace:^`; unpublish ui-v2 `0.19.0` |
| `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` | `0.20.0` (development) | `0.0.20` | first publish on the new scheme |
| `@abmex/ai` | `0.1.0` | `0.0.1` | unpublish `0.1.0`, republish as `0.0.1` |
| `0.7.0-next.N` prereleases | | `0.0.7-next.N` | history only, nothing republished |
  - 320 · chore(release): re-slot versions one place down and migrate to the org git workflow SSoT
  - 321 · fix(git): stamp hooks keep unstaged edits and the build number on amend
  - 322 · fix(git): rewrite HEAD from an isolated index so path-limited commits keep other staged files

## Task: feat/ai-components — phase E: the AI-domain components rebuilt in `@abmex/ai` on `@abmex/ui-v2` parts

Every composed component of the `ABMEX/AI` Storybook group (chat, composer, conversations, settings, status) and its controller hooks, rebuilt in `packages/ai/src/components/` from `@abmex/ui-v2` parts and shipped as `@abmex/ai/components`. Components take data through props; they do not import the persistence code. `@abmex/ui` v1 is unchanged.

Release 0.0.24 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` 0.0.2 (new `@abmex/ai/components` entry: 32 AI-domain components and hooks on ui-v2 parts).
  - 324 · docs(changelog): task header for feat/ai-components (phase E)
  - 325 · feat(ai): @abmex/ai/components entry on ui-v2 parts, with ConnectionIndicator
  - 326 · chore(git): union-merge CHANGELOG.md so parallel sub-branches never conflict on it
  - 327 · feat(ai): StreamingCursor on ui-v2 parts
  - 328 · feat(ai): ChatEmptyState on ui-v2 parts
  - 329 · feat(ai): ModelBadgeRow on ui-v2 parts
  - 330 · feat(ai): MessageViewToggle on ui-v2 parts
  - 331 · feat(ai): ChatBubble on ui-v2 parts
  - 332 · feat(ai): ToolResult on ui-v2 parts
  - 333 · feat(ai): ChatColumnLayoutContainer on ui-v2 parts
  - 334 · feat(ai): ChatMainLayoutContainer on ui-v2 parts
  - 335 · feat(ai): MessageList on ui-v2 parts
  - 336 · feat(ai): TransportLogPanel on ui-v2 parts
  - 338 · feat(themes): blink animation token; StreamingCursor uses it instead of v1 keyframes
  - 327 · feat(ai): SendButton on ui-v2 parts
  - 328 · feat(ai): StopButton on ui-v2 parts
  - 329 · feat(ai): AttachmentStrip on ui-v2 parts
  - 330 · feat(ai): InputBarKeyboardHandler on ui-v2 parts
  - 331 · feat(ai): PromptComposer on ui-v2 parts
  - 332 · feat(ai): ConversationEmptyState on ui-v2 parts
  - 333 · feat(ai): ConversationSearchField on ui-v2 parts
  - 334 · feat(ai): ConversationListItem on ui-v2 parts
  - 335 · feat(ai): ConversationsDrawer on ui-v2 parts
  - 348 · Merge remote-tracking branch 'origin/feat/ai-components--composer-conversations' into feat/ai-components
  - 327 · feat(ai): McpServerRow on ui-v2 parts
  - 328 · feat(ai): McpServerList on ui-v2 parts
  - 329 · feat(ai): ToolsPanel on ui-v2 parts
  - 330 · feat(ai): ProviderSettingsPanel on ui-v2 parts
  - 353 · Merge remote-tracking branch 'origin/feat/ai-components--settings' into feat/ai-components
  - 327 · feat(ai): useStreamingRate on ui-v2 parts
  - 328 · feat(ai): StreamingRate on ui-v2 parts
  - 329 · feat(ai): TokenCounter on ui-v2 parts
  - 330 · feat(ai): ContextWindowTracker on ui-v2 parts
  - 331 · feat(ai): ModelPicker on ui-v2 parts
  - 332 · feat(ai): useInputBarController on ui-v2 parts
  - 333 · feat(ai): AdapterProvider, v1 MerlynUIProvider on ui-v2 parts
  - 334 · feat(ai): useChatPaneController on ui-v2 parts
  - 362 · Merge remote-tracking branch 'origin/feat/ai-components--status-hooks' into feat/ai-components
  - 363 · feat(ai): role tokens instead of v1 alias classes, coverage test, AdapterProvider story title
  - 364 · docs(verification): regenerate tailwind matrix for the blink animation token
  - 365 · fix(storybook): scan packages/ai for Tailwind classes; document the consumer @source line
  - 351 · merge: development 0.0.20 into feat/sidebar

## Task: feat/sidebar — Sidebar compound with persisted state and a browser test (PR #30, supersedes #27, #21, #15)

Release 0.0.21 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. Adds `Sidebar`, `usePersistentState`, the Sidebar demo, and a Sidebar case in `pnpm test:browser`.
  - 352 · chore(release): 0.0.21
  - 353 · feat(ui-v2): port usePersistentState from v1 so the hooks coverage test holds
  - 354 · fix(ui): name a collapsed Sidebar item by reference when its label is not a string
  - 355 · chore(release): drop sed backup files committed with 0.0.21

## Task: docs/post-publish-records-0.0.19-0.0.20 — record the 0.0.19 and 0.0.20 publishes on development (folds PRs #40, #41)

The post-publish routine opened #40 and #41 against `main`; under the org workflow `main` takes PRs only from `development`, so both records land here and the two PRs close.

Release 0.0.22 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. Records only, no package change.
  - 324 · docs(release): open task for post-publish records 0.0.19 and 0.0.20
  - 325 · docs(continuity): record publishes 0.0.19 and 0.0.20 (from #40, #41)
  - 359 · merge: development 0.0.21 into docs/post-publish-records-0.0.19-0.0.20
  - 360 · chore(release): 0.0.22
  - 404 · chore(release): 0.0.23

## Task: feat/ui-v2-form-section — FormSection in @abmex/ui-v2; Braisenly form controls mapped to ui-v2 (retargets PR #32)

Owner decision 2026-12-20: the Braisenly form controls land in `@abmex/ui-v2`, not in frozen v1 `@abmex/ui`, so the governance baseline does not grow. ui-v2 already covers eight of the nine donor controls; this task adds the missing one, `FormSection`, and records the donor-to-ui-v2 mapping in `INTAKE.md`.

Release 0.0.23 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. Adds `FormSection` to `@abmex/ui-v2` (entry `@abmex/ui-v2/FormSection`). PR #32 closed unmerged, kept as tag `archive/2026-12-20/feat-intake-form-components`.
  - 324 · feat(ui-v2): open task for FormSection and the Braisenly form-control mapping
  - 325 · feat(ui-v2): FormSection, a titled fieldset compound for form groups
  - 359 · Merge remote-tracking branch 'origin/development' into feat/ui-v2-form-section
  - 360 · feat(ui-v2): FormSection part stories and docgen; map Braisenly form controls to ui-v2 in INTAKE
  - 366 · Merge remote-tracking branch 'origin/development' into feat/ui-v2-form-section
  - 367 · chore(release): 0.0.23
  - 368 · fix(ui-v2): FormSection disables RAC controls through their contexts and keeps an explicit Description id
  - 369 · test(ui-v2): tailwind coverage skips context-only RAC imports when finding a use site
  - 370 · fix(ui-v2): FormSection keeps fields mounted when disabled toggles and keeps symbol default slots
  - 415 · chore(release): 0.0.24

## Task: feat/ui-v2-search-result-card — HighlightedText and SearchResultCard in @abmex/ui-v2 from chatgpt-index (donor intake)

Owner directive 2026-12-21: chatgpt-index's generic search UI moves into `@abmex/ui-v2`. Imports `HighlightedText` (from `Highlight.tsx`) and `SearchResultCard` (from `MessageCard.tsx`); `ModeToggle.tsx` declined, `ToggleButtonGroup` covers it.

Release 0.0.25 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. Adds `HighlightedText` and `SearchResultCard` to `@abmex/ui-v2` (entries `@abmex/ui-v2/HighlightedText`, `@abmex/ui-v2/SearchResultCard`).
  - 362 · docs(changelog): open task feat/ui-v2-search-result-card
  - 363 · feat(ui-v2): HighlightedText and SearchResultCard from chatgpt-index
  - 364 · docs(intake): record the chatgpt-index search dispositions; parity test keys SearchResultCard parts by path
  - 375 · merge: origin/development into feat/ui-v2-search-result-card
  - 376 · chore(release): 0.0.24 (superseded: development took 0.0.24 for feat/ai-components)
  - 422 · merge: origin/development (0.0.24, feat/ai-components) into feat/ui-v2-search-result-card
  - 423 · chore(release): 0.0.25

## Task: fix/ui-v2-search-result-score-hidden — SearchResultCard.Score hides its explanation without consumer CSS

Live demo 2026-12-21 (chatgpt-index on ui-v2 0.0.25): in a consumer that does not compile Tailwind over ui-v2, `SearchResultCard.Score`'s explanation (`className="sr-only"`) rendered as visible text and pushed the compact title out. The explanation now uses the system's `VisuallyHidden` (inline styles), so it is hidden in every consumer.

Release 0.0.26 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged.
  - 425 · docs(changelog): open task fix/ui-v2-search-result-score-hidden
  - 426 · fix(ui-v2): SearchResultCard.Score hides its explanation with VisuallyHidden, not a Tailwind class
  - 427 · chore(release): 0.0.26
  - 429 · docs(changelog): task header for docs/ai-consumer-setup
  - 430 · docs(ai): install @abmex/ui-v2 and @abmex/themes alongside @abmex/ai
  - 431 · docs(ai): consumer CSS that works without @abmex/ui, and the pnpm release-age exemption
  - 432 · chore(release): 0.0.27

## Task: docs/theme-research-from-dirty — keep the 2026-10-22 theme research from a parked dirty branch

The theme normalization plan, the pinned Tailwind 4.3.0 default-theme reference, and the theme property audit and inventory existed only on `dirty/20261220T0232-continuity-catchup-version-edits`. They move into `docs/continuity/` unchanged (their links are relative to it); the rest of that branch is superseded and the branch is removed (owner decision 2026-12-21).

Release 0.0.28 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. Documentation only, no package change.
  - 434 · docs(continuity): open task to keep the theme research from the parked dirty branch
  - 435 · docs(continuity): add the 2026-10-22 theme normalization plan, Tailwind 4.3 reference and theme property audit
  - 436 · chore(release): 0.0.28
  - 438 · docs(changelog): task header for refactor/ai-generic-parts-to-ui-v2
  - 439 · feat(ui-v2): Button danger variant; StopButton uses it
  - 440 · feat(ui-v2): Glyph, the base 24x24 stroke SVG and twelve generic glyphs
  - 441 · refactor(ai): use ui-v2 Glyph for the generic inline SVGs
  - 442 · feat(ui-v2): RemoveButton, a small round X button with a required label
  - 443 · refactor(ai): AttachmentStrip uses ui-v2 RemoveButton; drop CornerRemoveButton
  - 444 · feat(ui-v2): SecretField, a TextField with a Show/Hide reveal toggle
  - 445 · refactor(ai): settings panels on ui-v2 FormSection, ToggleButtonGroup and SecretField
  - 446 · docs(governance): placement — AI components and primitives in @abmex/ai, general UI in @abmex/ui-v2
  - 447 · fix(ui-v2): Glyph Set story passes no children to the ready-made glyphs

## Task: docs/post-publish-records-0.0.25-0.0.28 — record the 0.0.25 to 0.0.28 publishes on development (folds PRs #50, #52, #56, #58)

The post-publish routine opened one record PR per publish against `main`, which takes PRs only from `development`; the four records land here and the four PRs close.

Release 0.0.29 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. Records only, no package change.
  - 438 · docs(release): open task for post-publish records 0.0.25 to 0.0.28
  - 439 · docs(continuity): record publishes 0.0.25 to 0.0.28 (from #50, #52, #56, #58)
  - 440 · chore(release): 0.0.29
  - 452 · chore(release): 0.0.30
  - 453 · fix: SecretField passes unstyled to its toggle; segmented fields keep an explicit ariaLabel
  - 454 · fix(ui-v2): RemoveButton drops its glyph size under unstyled

## Task: docs/intake-chatgpt-index-renderers — chatgpt-index added as a donor to the CodeBlock, MarkdownRenderer, CopyButton, MermaidDiagram and Markdown math intake rows

Disposition pass, on the owner's direction (2026-12-21), over the renderers chatgpt-index still keeps natively after its search moved to `@abmex/ui-v2`. No new rows: each of its items already has one. The rows gain chatgpt-index as a donor and the features only it carries.

Release 0.0.30 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. Docs only, no package change.
  - 442 · docs(changelog): open task for the chatgpt-index renderer intake pass
  - 443 · docs(intake): chatgpt-index as donor to the CodeBlock, MarkdownRenderer, CopyButton, MermaidDiagram and math rows
  - 444 · chore(release): 0.0.30
  - 459 · chore(release): 0.0.31
  - 460 · fix(storybook): SearchResultCard stories get a density control; the controls gate names a story without a Controls tab

## Task: feat/storybook-release-gate — Storybook is a mandatory step before every release

Owner directive 2026-12-21: packages were published repeatedly while the served Storybook stayed behind. Every exported component of `@abmex/ui` and `@abmex/ai` now needs a story (`@abmex/ui-v2` already had the check), and a release needs a receipt that proves the Storybook built from the same sources is live.

Release 0.0.31 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. Stories, tests, gates and docs only; no component API change.
  - 446 · docs(changelog): open task feat/storybook-release-gate
  - 447 · feat(storybook): stories for Sidebar, IconLabel and the uncovered v1 hooks; coverage read from real exports
  - 448 · feat(release): storybook_release.py and the receipt gate in ci and publish
  - 449 · docs(governance): the Storybook step is mandatory before every release (owner ruling 2026-12-21)
  - 450 · chore(release): 0.0.31
  - 451 · chore(release): storybook receipt for 0.0.31
  - 452 · fix(storybook): the collapsed Sidebar story hides its own text, as callers must
  - 453 · fix(release): deploy without a credential helper that is not installed; failures say what failed
  - 454 · fix(storybook): story tests take a free port, so two worktrees can run them at once
  - 455 · fix(storybook): SearchResultCard stories get a density control; the controls gate names a story without a Controls tab
  - 456 · chore(release): storybook receipt for the final 0.0.31 sources
  - 457 · fix(storybook): the ThemeToggle controller story themes its own element, not the page (Codex P2)
  - 458 · chore(release): storybook receipt after the ThemeToggle fix
  - 475 · chore(release): 0.0.32
  - 476 · chore(release): storybook receipt for 0.0.32
  - 477 · fix(ui-v2): SecretField lets the consumer set autoComplete and spellCheck
  - 478 · chore(storybook): release receipt for 0.0.32

## Task: docs/post-publish-routine-development — the post-publish routine records on development (folds PR #63)

The cloud routine opened a record PR against `main` after every publish, and `main` takes PRs only from `development`. Its stored prompt now targets `development` and accepts `+BUILD` versions (owner decision 2026-12-21); `docs/routines/post-publish.md` carries the same text. The 0.0.31 record from #63 lands here.

Release 0.0.33 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. Documentation only, no package change.
  - 480 · docs(routines): open task for the post-publish routine on development
  - 481 · docs(routines): post-publish routine opens its record PR against development; record publish 0.0.31
  - 482 · chore(release): 0.0.33
  - 484 · docs(changelog): task header for fix/demo-lan-hosts

## Task: feat/ui-v2-renderer-options — chatgpt-index's renderer features as opt-in options of CodeBlock, MarkdownRenderer and CopyButton, and MermaidDiagram

Intake Wave 1 rows 1, 2 and 6 and Wave 2 row 4. Owner ruling 2026-12-21: where a donor overlaps an existing component, its functionality is built into that component as additive, optional functionality; defaults do not change. `MermaidDiagram` has no counterpart and is a new component behind its own subpath.

Release 0.0.34 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` unchanged. ui-v2 gains opt-in options on CodeBlock, MarkdownRenderer and CopyButton, `MermaidDiagram`, the `CodeBlock/light` and `MarkdownRenderer/light` entries, and `mermaid` as an optional peer dependency. `c++` and `c#` fences are now highlighted.
  - 446 · docs(changelog): open task for the renderer options
  - 447 · feat(ui-v2): CopyButton insecureFallback copies on plain-HTTP origins
  - 448 · feat(ui-v2): opt-in CodeBlock and MarkdownRenderer options, and /light entries without a bundled highlighter
  - 449 · feat(ui-v2): MermaidDiagram, with mermaid as an optional peer dependency
  - 450 · fix(ui-v2): MermaidDiagram keeps its accessible name on re-render and draws in theme colours
  - 451 · fix(ui-v2): MermaidDiagram binds the interactions mermaid returns
  - 486 · chore(release): 0.0.33
  - 487 · test(ui-v2): stories for the renderer options that had none
  - 488 · chore(storybook): release receipt for 0.0.33
  - 493 · chore(release): 0.0.34

## Task: feat/shared-search — one search component set and the `@abmex/search` logic package, for claude-export-viewer and chatgpt-index

Owner decisions 2026-12-21: search logic that claude-export-viewer and chatgpt-index each kept natively (debounced query, mode, score formatting, degrade to full-text, reciprocal rank fusion) moves into a new framework-free package `@abmex/search`; `@abmex/ui-v2` gains the composed `CEVSearch` (inline and modal presentations), the hook `useCEVSearch` and the missing primitive `InlineAlert`. The `CEV` prefix names the donor on the owner's ruling. Retrieval SQL stays in each app.

Release 0.0.35 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep (ui-v2 gains `CEVSearch`, `useCEVSearch`, `InlineAlert`); `@abmex/search` 0.0.1 (new package: search contract, HTTP and merged clients, `formatScore`, `rrf`, `createSearchEngine`); `@abmex/ai` unchanged.
  - 460 · docs(changelog): open task feat/shared-search
  - 461 · feat(search): @abmex/search — contract, http and merged clients, formatScore, rrf, engine
  - 462 · feat(ui-v2): InlineAlert — an in-flow notice with tone, title, body and an action slot
  - 463 · feat(ui-v2): useCEVSearch — debounced query, one request at a time, stale-while-loading, retry over an injected client
  - 464 · feat(ui-v2): CEVSearch — search-as-you-type over an injected client, inline and modal presentations
  - 465 · docs(governance): intake row 20 and the owner ruling on the CEV prefix
  - 466 · fix(storybook): the CEVSearch modal story passes typed args
  - 493 · merge: origin/development (0.0.33) into feat/shared-search
  - 494 · docs(changelog): the feat/shared-search task section is the last one again after the merge
  - 495 · docs(changelog): drop lines of another task that the union merge copied into this section
  - 496 · docs(changelog): restore development's lines; this task's section follows them
  - 498 · feat(ui-v2): CEVSearch names a failed source of a merged client and has a close button in the modal
  - 499 · fix(ui-v2): CEVSearch and useCEVSearch are generic over the client's hit type, so @abmex/search hits reach callbacks as typed
  - 500 · fix(ui-v2): CEVSearch does not report 'no matches' when a source failed
  - 501 · fix(ui-v2): useCEVSearch forgets the last answer when requests stop, so a reopened dialog reports loading (Codex P2)
  - 502 · fix(search): the export map resolves for require as well as import (Node scripts run through tsx)
  - 503 · fix(ui-v2): ListBox items do not shrink in a height-limited list; CEVSearch hits are card-shaped and their highlight shows on an overlay
  - 515 · merge: origin/development (0.0.34) into feat/shared-search
  - 516 · chore(release): 0.0.35
  - 517 · docs(changelog): the line of the 0.0.35 release commit, which its hook could not write
  - 518 · fix(search): type declarations resolve under Node's module resolution; publint and attw gate the package
  - 519 · test(ui-v2): the scrolling ListBox story waits for its items before it measures
  - 520 · fix(ui-v2): CEVSearch keeps focus in the field after a recent query; Retry outline follows the alert colour; fixture marks match its query
  - 521 · chore(release): storybook receipt for 0.0.35
  - 522 · fix(search): built-in fusion serves keyword results with the notice when the semantic arm already fell back (Codex P2)
  - 523 · fix(search): the degraded fusion page reports hasMore from the candidate pool (Codex P2)
  - 524 · fix(search): fused paging asks each arm for enough to cover the page and reports more when an arm holds more (Codex P2)

## Task: fix/demo-lan-hosts — the two Vite demos answer on their `.local` name

Both demos bound all interfaces but returned 403 to `largo.local`, because Vite rejects unknown host names. The allowed hosts now come from each demo's `.env`. The docs link the organization port registry.

Release 0.0.36 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep, no change to published code; `@abmex/ai` and `@abmex/search` unchanged.
  - 527 · merge: origin/development (0.0.35) into fix/demo-lan-hosts
  - 528 · fix(ui): the demos accept their .local names from .env; README links the port registry
  - 529 · chore(release): 0.0.36

## Task: fix/code-string-theme-token — a theme role for strings in code, and no page scroll from mermaid's empty tooltip

Strings in highlighted code were drawn in `--warning`, which the themes define as a fill (dark text on it), so in light mode they reached only 1.8:1 (phosphor) and 3.1:1 (cev). The themes gain the role `--code-string`, checked at 4.5:1 on `--code-bg` by the contrast gate, and both code blocks use it (owner ruling 2026-12-21: a theme change, not a one-off). `MermaidDiagram` pins mermaid 11's empty tooltip to the top of the page.

Release 0.0.37 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` and `@abmex/search` unchanged. themes gains the role `--code-string`. An app that recoloured strings by overriding `--warning` around a code block overrides `--code-string` instead.
  - 497 · docs(changelog): open task for the code string role
  - 498 · fix(themes): --code-string, a readable role for strings in code; mermaid's empty tooltip adds no page scroll
  - 528 · chore(release): 0.0.37
  - 529 · chore(release): storybook receipt for 0.0.37
  - 535 · merge: origin/development (0.0.36) into fix/code-string-theme-token

## Task: feat/lab-card-stack — `CardStack` lab component, standalone `Card`, motion tokens

Lab experiment in `packages/ui-v2/src/lab/` (Storybook only, not exported, not published; owner ruling 2026-12-22): an N-card 3D stack with carousel controls, autoplay and a multi-track Web Animations API transition, plus a motion control panel. Adds the standalone `Card` component and named motion tokens (durations, easings) to `@abmex/themes`. Tailwind 4.3.0 to 4.3.5.

Release 0.0.38 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep (themes gains 24 named easing curves and the `slowest`, `stagger` and `essential` durations, with a reduced-motion opt-out per token; ui-v2 ships no new export: `CardStack`, `Card` and `PageDots` are lab items in Storybook only); `@abmex/ai` and `@abmex/search` unchanged.
  - 539 · docs(changelog): open task feat/lab-card-stack
  - 540 · feat(themes): named easing curves, slowest, stagger and essential durations
  - 541 · chore(deps): tailwindcss and @tailwindcss/vite 4.3.0 to 4.3.5
  - 542 · docs(verification): Tailwind coverage matrix for the new motion tokens
  - 543 · feat(ui-v2): lab CardStack, Card and PageDots
  - 544 · test(browser): animation_profile.py, a CDP profiler for click-driven animations
  - 545 · perf(ui-v2): CardStack step measured and tightened
  - 546 · docs(verification): CardStack animation profile evidence, 2026-12-22
  - 547 · perf(ui-v2): CardStack rehearses its step at idle; profiler runs on Windows and inside a manager frame
  - 548 · docs(continuity): feat/lab-card-stack state before compaction
  - 549 · test(css): accept Tailwind 4.3.5 flattened variant selectors
  - 550 · fix(lab): CardStack honours defaultIndex on the first render; component tests
  - 551 · chore(release): 0.0.38
  - 552 · test(storybook): play functions and missing states for the lab stories and motion tokens
  - 553 · test(storybook): make the unstyled PageDots story visible
  - 554 · chore(release): storybook receipt for 0.0.38
  - 555 · fix(lab): CardStack no longer widens the page in narrow views; toolbar and dot group names are labels
  - 556 · test(storybook): TranslatedLabels covers the toolbar and dot group names
  - 557 · chore(release): storybook receipt for 0.0.38 after the CardStack fix
  - 558 · fix(lab): CardStack root clips both axes, so the clip margin applies
  - 559 · chore(release): storybook receipt for 0.0.38 with both-axis clipping
  - 560 · fix(lab): CardStack clip margin follows the inline-end viewport edge
  - 561 · chore(release): storybook receipt for 0.0.38 after the clip margin fix
  - 562 · fix(lab): CardStack holds autoplay for pointer and focus separately; the stage ref reaches the consumer
  - 563 · chore(release): storybook receipt for 0.0.38 after the review fixes

## Task: fix/ai-warning-text-contrast — warning text in the provider settings panel is readable

`ProviderSettingsPanel` in `@abmex/ai` drew its test warning and the warning icon in `--warning`, a fill the themes do not hold to text contrast, so in light mode they were faint. Both now use `--warning-soft-fg`, the readable warning text role. The governance ratchet gains the rule `warning-as-text`, so no component can bring it back.

Release 0.0.39 (patch, merge into `development`): `@abmex/ai` 0.0.5 (readable warning text in `ProviderSettingsPanel`); `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep, no code change; `@abmex/search` unchanged.
  - 565 · docs(changelog): open task fix/ai-warning-text-contrast
  - 566 · fix(ai): ProviderSettingsPanel draws warning text in --warning-soft-fg; governance rule warning-as-text
  - 567 · chore(release): 0.0.39
  - 568 · chore(release): storybook receipt for 0.0.39

## Task: feat/theme-claude — the `claude` theme family and the org default fonts

Owner request 2026-12-24: a third theme family, `claude`, with a light and a dark mode, built from every colour in the owner's two reference images. The styleguide records the org default fonts: Rethink Sans (sans), Newsreader (serif) and Victor Mono (mono), all variable.

Release 0.0.40 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` and `@abmex/search` unchanged. themes gains the `claude` family (`@abmex/themes/claude/*`, light and dark), the Newsreader font files and `--font-serif`; ui and ui-v2 have no code change.
  - 570 · docs(governance): org default fonts; open task feat/theme-claude
  - 571 · feat(themes): claude theme family from the owner's screenshots; Newsreader and --font-serif; never pure white
  - 572 · feat(themes): theme demo page and its check, for every family
  - 573 · docs(continuity): feat/theme-claude handoff
  - 575 · Merge remote-tracking branch 'origin/development' into claude/post-publish-0.0.37
  - 578 · Merge remote-tracking branch 'origin/development' into claude/post-publish-0.0.39

## Task: feat/ui-v2-sidebar — Sidebar in `@abmex/ui-v2`, with opt-in infinite scroll

`Sidebar` moves from the frozen `@abmex/ui` to `@abmex/ui-v2` on the Base Component Contract 1.0: collapse (to nothing, or to icons), a resize rail by pointer and keyboard, and the parts Header, Content, Footer, Group, GroupLabel, Item, Trigger and Rail. New and off unless asked for: `Sidebar.Content` takes `infiniteScroll`, which loads the next page of a configurable `pageSize` as the end of the list comes near, until the caller says there is no more; a failed page stops it and offers a retry. `@abmex/ui` is unchanged. The stale 1.0.0 promotion commit on `main` is merged back without content, so `development` can be promoted again.

Release 0.0.41 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep (ui-v2 gains `Sidebar`, `useSidebar` and `sidebarVariants`); `@abmex/ai` and `@abmex/search` unchanged.
  - 583 · docs(changelog): open task feat/ui-v2-sidebar
  - 584 · feat(ui-v2): Sidebar from the frozen @abmex/ui, with opt-in infinite scroll on Sidebar.Content
  - 585 · chore(release): 0.0.40
  - 586 · fix(ui-v2): Sidebar rail focus and hover, collapsed centering, loading after a same-render page
  - 584 · Merge remote-tracking branch 'origin/development' into feat/theme-claude
  - 585 · fix(themes): claude surface-3 carries body and muted text at 4.5:1; the contrast gate checks surface-3
  - 586 · test(themes): pair counts of the wider contrast gate
  - 587 · fix(themes): demo selected row in claude light; Tailwind coverage report for the new gate
  - 588 · chore(release): storybook receipt for 0.0.40
  - 597 · merge: origin/development (0.0.40, claude theme) into feat/ui-v2-sidebar, versions cut to 0.0.41
  - 598 · chore(release): storybook receipt for 0.0.41
  - 599 · fix(ui-v2): Sidebar trigger and rail follow the id given to Sidebar.Content
  - 600 · chore(release): storybook receipt for 0.0.41

## Task: fix/mono-12-ai-push-search-total — mono text at 12px, the dark CEV menu, and two client bugs

Owner request 2026-12-26. Mono text without a size inherited 16px from the browser; it is now 0.75rem everywhere. In dark CEV a hovered menu row had the menu's own colour and could not be seen. Fixes [#81](https://github.com/zautke/abmex-design-system/issues/81) and [#82](https://github.com/zautke/abmex-design-system/issues/82).

Release 0.0.42 (patch, merge into `development`): `@abmex/themes`, `@abmex/ui`, `@abmex/ui-v2` in lockstep; `@abmex/ai` 0.0.6; `@abmex/search` 0.0.2. themes: unsized `font-mono`, `code`, `kbd`, `samp` and `pre` are 0.75rem, `text-mono` and `text-mono-emphasis` go from 0.8125rem to 0.75rem, `text-mono-sm` from 0.75rem to 0.6875rem; dark CEV `--overlay` is `#1f1f1f`. ui-v2: `Keyboard`, `ColorField` and `SecretField` use 0.75rem for mono text. ai: a push in one log no longer makes a push of another log in the same browser return without sending. search: the built-in fusion no longer reports a total when an arm holds more hits than it returned.
  - 607 · fix(ai): the push lock is per log, so another log in the same browser still sends (#81)
  - 608 · fix(search): an arm whose total is above its hits counts as truncated (#82)
  - 609 · feat(themes): mono text is 0.75rem by default; dark cev menus show the hovered row
  - 610 · fix: mono size beats Tailwind's reset; fused search stops past the pool (review of #85)
  - 611 · chore(release): storybook receipt for 0.0.42

## Task: chore/freeze-ui — the freeze of `@abmex/ui` is enforced

Owner, 2026-12-27: agents kept adding to the frozen package. `packages/ui` is now private and outside the version lockstep, so nothing publishes it again (0.0.42 is its last version), and `check-governance.mjs` fails on any change to it. The rules that asked for new stories and versions there are gone. `CLAUDE.md` and the onboarding start with the kb root notes `OrgPolicies` and `MessageBoard`.

Release 0.0.43 (patch, merge into `development`): `@abmex/themes` and `@abmex/ui-v2` in lockstep, no code change; `@abmex/ai` and `@abmex/search` unchanged. First release without `@abmex/ui`.
  - 613 · chore(ui)!: @abmex/ui is frozen and enforced: private, no version, no publish, no change
  - 614 · chore(release): 0.0.43
  - 615 · chore(release): storybook receipt for 0.0.43

## Task: feat/search-refinements — CEVSearch: nine defects, groups, Show more, filters, links

Owner, 2026-12-27: research what leading search interfaces have that `CEVSearch` lacks, then fix and extend it. Requirement: `docs/requirements/CEVSearch.md`.

Release 0.0.44 (patch, merge into `development`): `@abmex/themes` and `@abmex/ui-v2` in lockstep; `@abmex/search` 0.0.3; `@abmex/ai` unchanged. ui-v2 `CEVSearch` gains `maxLimit` (Show more), `groupBy`, `toolbar`, `activeFilters` with `onRemoveFilter` and `onClearFilters`, `getHref`, and a second argument of `onAction` with the rank, query and mode; `renderHit` also gets `grouped`. An empty answer now offers the other modes. `onQueryChange` now also fires once at mount when the field starts with text. An option is named by its title and described by its snippet: a custom `renderHit` should use `<Text slot="label">` and `<Text slot="description">`. The `summary` label is called with `hasMore` as well as `limit`. search: `mergeClients` passes on `total` and `hasMore`.
  - 619 · feat(ui-v2): the match shows in a clamped snippet; release 0.0.44, search 0.0.3
  - 620 · chore(release): 0.0.44
  - 621 · fix(ui-v2): CEVSearch keeps focus, hits and paging right in the edge cases of the review (#94)
  - 622 · test(ui-v2): a CEVSearch story for hits that are links (#94)
  - 623 · chore(release): storybook receipt for 0.0.44

## Task: feat/ui-v2-joined-toggle-group — a joined `ToggleButtonGroup`, icon-only `ToggleButton`, six glyphs

`ToggleButtonGroup` in `@abmex/ui-v2` takes `variant="joined"`: one frame, one hairline between options, and a bar under the selected option, so the selection is not shown by colour alone. `ToggleButton` takes `iconOnly`, a square button for an icon named by `aria-label`. New glyphs: `WrapGlyph`, `ColumnsGlyph`, `CopyGlyph`, `CheckGlyph`, `ExpandGlyph`, `CollapseGlyph`. Defaults keep today's look. Requirements: `docs/requirements/OutputSelector.md` G1 to G5 and `Icon.md` G1 (pull request #78).
  - 613 · docs(changelog): open task feat/ui-v2-joined-toggle-group
  - 614 · feat(ui-v2): joined ToggleButtonGroup, icon-only ToggleButton, six glyphs (checks not run yet)

## Task: feat/ui-v2-code-block-controls — `CodeBlock` takes the blog's look by default, with working icon controls

Owner order 2026-12-27. **This changes the default look of every `CodeBlock`:** nothing above the code, and icon buttons over its top right corner on hover or focus, as in the blog. The bar with the language is `variant="header"`. The controls are parts on `IconButton`: `CodeBlock.CopyButton` (the icon changes to a check mark and back), `.LineNumbersToggle` (the numbers' column opens and closes), `.WrapToggle` and `.ExpandToggle` (glides between the `maxHeight` cut and the whole code); pass them as children to place them yourself. `format` indents JSON by changing white space only, so long integers, duplicate keys and escapes stay exactly as given. Also `fileName`, `highlightLimit`, `iconOnly` on `CopyButton`, and `HashGlyph`. The code's size is the monospace token (`text-mono`, 12px). Requirement: `docs/requirements/CodeBlock.md` (pull request #78).
  - 615 · docs(changelog): open task feat/ui-v2-code-block-controls
  - 616 · feat(ui-v2): CodeBlock floating look, icon controls, JSON formatting, height cap; icon-only CopyButton (checks not run yet)
  - 617 · test(ui-v2): formatJson comparison reads escapes
  - 615 · fix(ui-v2): icon-only ToggleButton is square; the parity test knows the new glyphs
  - 619 · Merge branch 'feat/ui-v2-joined-toggle-group' into feat/ui-v2-code-block-controls; fix the unstyled controls and the measuring leftover
  - 620 · docs(verification): Tailwind coverage report
  - 620 · Merge origin/development into feat/ui-v2-joined-toggle-group
  - 626 · Merge feat/ui-v2-joined-toggle-group into feat/ui-v2-code-block-controls
  - 627 · fix(ui-v2): CodeBlock's floating bar lies on the file name's row
  - 628 · fix(ui-v2): CodeBlock shortens a long file name before the language
  - 629 · feat(ui-v2)!: CodeBlock's default is the blog's look; controls are IconButton parts that animate (checks not run yet)
  - 621 · docs(verification): Tailwind coverage report
  - 617 · docs(requirements): CEVSearch; useCEVSearch and mergeClients carry it
  - 618 · feat(ui-v2): CEVSearch groups, shows more, filters, links and recovers from an empty answer
  - 630 · Merge origin/development into feat/ui-v2-joined-toggle-group
  - 640 · Merge feat/ui-v2-joined-toggle-group into feat/ui-v2-code-block-controls
