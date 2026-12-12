# Code snippets and docs code blocks: coverage matrix (codeblocks)

Checked 2026-12-10; matrix regenerated 2026-12-12 over every story of the built index. Storybook 11.0.3 (`storybook`, `@storybook/react-vite`, `@storybook/addon-docs`), Prettier 3.10.2,
React Aria Components 1.23.0, @heroui/styles 3.2.2, @abmex/ui-v2 CodeBlock (react-syntax-highlighter 16.1.1).

## Sources

- Scope, counts and the per-story matrix are generated: see the generated block at the end of this file
  (`scripts/generate-codeblocks-matrix.mjs`, from the built index and the check's own report).
- Primary sources read: `@storybook/react/dist/entry-preview-docs.js` (jsxDecorator, react-element-to-jsx-string emits
  multi-line JSX), `@storybook/addon-docs/dist/blocks.js` (Canvas, Source, useSourceProps, `withMdxComponentOverride`,
  Markdown overrides), `_browser-chunks/chunk-RVCCNNTU.js` (`docs.components` merged into MDX components),
  `@heroui/styles/dist/components/tag.css` (`.tag { inline-flex }`), Context7 `/storybookjs/storybook` (Prettier transform recipe).

## Root causes and fixes

1. Collapsed rendering: HeroUI's `.tag` class (via @abmex/ui's compiled stylesheet) matched the highlighter's
   `<span class="token tag">` and made it inline-flex, which drops whitespace-only text. Fix: `apps/storybook/.storybook/preview.css`
   `:where(pre .token, code .token) { all: revert }` (unlayered, zero specificity).
2. Unformatted sources: a story's own source (render functions, `docs.source.code`) is shown as written. Fix:
   `apps/storybook/src/docs/formatSnippet.ts` (Prettier) as `docs.source.transform` and again for every CodeBlock value.
3. Owner requirement: docs code in the ABMEX CodeBlock. `apps/storybook/src/docs/AbmexDocsBlocks.tsx` registered as
   `parameters.docs.components` (Canvas, Source, Markdown, MDX `code`/`pre`). The manager Code panel is manager UI
   and keeps Storybook's highlighter (formatted, checked below).

## Evidence

### 2026-12-12: every story of the built index

The matrix first written on 2026-12-10 listed the 604 stories of that day's index. The independent audit of 2026-12-12
(`independent-audit.md`, D8) found the index had grown to 962 stories, 358 of them under ABMEX/UI-v2 (every hook story, and
the part stories added after 2026-12-10), outside the matrix. The matrix is now generated, so it cannot fall behind the index:

1. `pnpm build-storybook`
2. `node tests/browser/storybook-controls.test.mjs --report <report.json>` (every story and every Docs page of the build)
3. `node scripts/generate-codeblocks-matrix.mjs --report <report.json>` (`--check` fails when this file is not current)

The run's summary lines are in the generated block.

### 2026-12-10: the fixes (604 stories at the time)

- Full checker run before the Prettier fix (2026-12-10 17:44, all stories and Docs pages):
  - stories: 600; without controls: 0; not rendered: 0; without a code snippet: 21; negative fixtures caught: 3 of 3
  - docs pages: 265; code blocks checked: 738; badly rendered or unformatted: 18; negative fixtures caught: 1 of 1
  No Docs code block rendered collapsed (fix 1 holds on all 265 pages of that run); every failure was an unformatted story source.
- The status column of that day's matrix came from each story's dumped Code-panel snippet from that run, passed
  through `formatSnippet` and the checker's `formatProblem` offline. That matrix is replaced by the generated one below,
  whose status is the live check's own verdict.
- Live subset run after all fixes (`--filter colorslider`, every negative fixture included):
  - stories: 4; without controls: 0; not rendered: 0; without a code snippet: 0; negative fixtures caught: 3 of 3
  - docs pages: 3; code blocks checked: 6; badly rendered or unformatted: 0; negative fixtures caught: 2 of 2
  - ℹ pass 2
  - ℹ fail 0
- Prettier cannot parse two snippets (`react-aria-components-tokenfield--example`, `--auto-tokenize`: react-element-to-jsx-string
  prints `defaultValue={Hello @username!}`); they are shown as written, already one attribute per line, and pass.
- Negative fixtures: `checks-negative-fixtures--unformatted-snippet` (story check), `checks-collapsed-code-block--docs`
  (collapse) and `checks-storybook-highlighter--docs` (not an `.abmex-CodeBlock`), all caught.

<!-- generated: scripts/generate-codeblocks-matrix.mjs (start) -->
<!-- generated: scripts/generate-codeblocks-matrix.mjs (end) -->
