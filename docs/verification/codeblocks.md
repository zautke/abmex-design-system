# Code snippets and docs code blocks: coverage matrix (codeblocks)

Checked 2026-12-10. Storybook 11.0.3 (`storybook`, `@storybook/react-vite`, `@storybook/addon-docs`), Prettier 3.10.2,
React Aria Components 1.23.0, @heroui/styles 3.2.2, @abmex/ui-v2 CodeBlock (react-syntax-highlighter 16.1.1).

## Scope and sources

- Items: every `type: "story"` entry of the built `apps/storybook/storybook-static/index.json` (604 stories,
  267 Docs pages), the same list `tests/browser/storybook-controls.test.mjs` derives at run time. The Storybook MCP
  `docs-list` (dev server, 2026-12-10) names the component id in the third column (`-`: docs-only or hooks/token entries).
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

- Full checker run before the Prettier fix (2026-12-10 17:44, all stories and Docs pages):
  - stories: 600; without controls: 0; not rendered: 0; without a code snippet: 21; negative fixtures caught: 3 of 3
  - docs pages: 265; code blocks checked: 738; badly rendered or unformatted: 18; negative fixtures caught: 1 of 1
  No Docs code block rendered collapsed (fix 1 holds on all 265 pages of that run); every failure was an unformatted story source.
- Status column below: each story's dumped Code-panel snippet from that run, passed through `formatSnippet` and the
  checker's `formatProblem` offline (this file's generator), i.e. what fix 2 shows. Full live gates are run by the lead
  on the merged branch (amendment 2026-12-10 21:50).
- Live subset run after all fixes (`--filter colorslider`, every negative fixture included):
  - stories: 4; without controls: 0; not rendered: 0; without a code snippet: 0; negative fixtures caught: 3 of 3
  - docs pages: 3; code blocks checked: 6; badly rendered or unformatted: 0; negative fixtures caught: 2 of 2
  - ℹ pass 2
  - ℹ fail 0
- Prettier cannot parse two snippets (`react-aria-components-tokenfield--example`, `--auto-tokenize`: react-element-to-jsx-string
  prints `defaultValue={Hello @username!}`); they are shown as written, already one attribute per line, and pass.
- Negative fixtures: `checks-negative-fixtures--unformatted-snippet` (story check), `checks-collapsed-code-block--docs`
  (collapse) and `checks-storybook-highlighter--docs` (not an `.abmex-CodeBlock`), all caught.

## Counts per group

| group | stories | covered | of which fixed by Prettier | failing | negative fixtures |
|---|---|---|---|---|---|
| ABMEX/AI | 153 | 153 | 3 | 0 | 0 |
| ABMEX/Theme | 6 | 6 | 0 | 0 | 0 |
| ABMEX/Tokens | 12 | 12 | 7 | 0 | 0 |
| ABMEX/UI | 195 | 195 | 11 | 0 | 0 |
| ABMEX/UI-v2 | 142 | 142 | 0 | 0 | 0 |
| Checks (negative fixtures) | 5 | 2 | 0 | 0 | 3 |
| React Aria | 91 | 91 | 0 | 0 | 0 |
| **all** | 604 | 601 | 21 | 0 | 3 |

No item is missing or declined.

## Per story

| story id | group | Storybook MCP component | lines | widest line | status |
|---|---|---|---|---|---|
| react-aria-components-breadcrumbs--example | React Aria | react-aria-components-breadcrumbs | 5 | 57 | covered |
| react-aria-components-button--example | React Aria | react-aria-components-button | 1 | 44 | covered |
| react-aria-components-calendar--example | React Aria | react-aria-components-calendar | 1 | 36 | covered |
| react-aria-components-checkbox--example | React Aria | react-aria-components-checkbox | 1 | 32 | covered |
| react-aria-components-checkboxgroup--example | React Aria | react-aria-components-checkboxgroup | 5 | 52 | covered |
| react-aria-components-colorarea--example | React Aria | react-aria-components-colorarea | 6 | 35 | covered |
| react-aria-components-colorfield--example | React Aria | react-aria-components-colorfield | 1 | 56 | covered |
| react-aria-components-colorpicker--example | React Aria | react-aria-components-colorpicker | 1 | 54 | covered |
| react-aria-components-colorslider--example | React Aria | react-aria-components-colorslider | 8 | 21 | covered |
| react-aria-components-colorswatch--example | React Aria | react-aria-components-colorswatch | 1 | 29 | covered |
| react-aria-components-colorswatchpicker--example | React Aria | react-aria-components-colorswatchpicker | 8 | 40 | covered |
| react-aria-components-colorwheel--example | React Aria | react-aria-components-colorwheel | 1 | 48 | covered |
| react-aria-components-combobox--example | React Aria | react-aria-components-combobox | 6 | 65 | covered |
| react-aria-components-commandpalette--example | React Aria | react-aria-components-commandpalette | 15 | 57 | covered |
| react-aria-components-datefield--example | React Aria | react-aria-components-datefield | 1 | 32 | covered |
| react-aria-components-datepicker--example | React Aria | react-aria-components-datepicker | 1 | 33 | covered |
| react-aria-components-daterangepicker--example | React Aria | react-aria-components-daterangepicker | 1 | 38 | covered |
| react-aria-components-dialog--example | React Aria | react-aria-components-dialog | 24 | 74 | covered |
| react-aria-components-disclosure--example | React Aria | react-aria-components-disclosure | 4 | 69 | covered |
| react-aria-components-disclosuregroup--example | React Aria | react-aria-components-disclosuregroup | 14 | 61 | covered |
| react-aria-components-form--example | React Aria | react-aria-components-form | 10 | 39 | covered |
| react-aria-components-gridlist--example | React Aria | react-aria-components-gridlist | 100 | 191 | covered |
| react-aria-components-gridlist--sections | React Aria | react-aria-components-gridlist | 70 | 180 | covered |
| react-aria-components-link--example | React Aria | react-aria-components-link | 3 | 67 | covered |
| react-aria-components-listbox--example | React Aria | react-aria-components-listbox | 6 | 62 | covered |
| react-aria-components-listbox--sections | React Aria | react-aria-components-listbox | 20 | 65 | covered |
| react-aria-components-menu--example | React Aria | react-aria-components-menu | 15 | 34 | covered |
| react-aria-components-meter--example | React Aria | react-aria-components-meter | 1 | 42 | covered |
| react-aria-components-modal--example | React Aria | react-aria-components-modal | 17 | 74 | covered |
| react-aria-components-navigationtree--example | React Aria | react-aria-components-navigationtree | 1 | 55 | covered |
| react-aria-components-navigationtree--sections | React Aria | react-aria-components-navigationtree | 1 | 64 | covered |
| react-aria-components-numberfield--example | React Aria | react-aria-components-numberfield | 1 | 47 | covered |
| react-aria-components-popover--example | React Aria | react-aria-components-popover | 9 | 67 | covered |
| react-aria-components-progressbar--example | React Aria | react-aria-components-progressbar | 1 | 43 | covered |
| react-aria-components-progresslist--example | React Aria | react-aria-components-progresslist | 6 | 61 | covered |
| react-aria-components-radiogroup--example | React Aria | react-aria-components-radiogroup | 5 | 46 | covered |
| react-aria-components-rangecalendar--example | React Aria | react-aria-components-rangecalendar | 1 | 41 | covered |
| react-aria-components-searchfield--example | React Aria | react-aria-components-searchfield | 1 | 61 | covered |
| react-aria-components-select--example | React Aria | react-aria-components-select | 6 | 37 | covered |
| react-aria-components-sheet--example | React Aria | react-aria-components-sheet | 4 | 29 | covered |
| react-aria-components-sheet--snap-points | React Aria | react-aria-components-sheet | 4 | 52 | covered |
| react-aria-components-slider--example | React Aria | react-aria-components-slider | 8 | 32 | covered |
| react-aria-components-switch--example | React Aria | react-aria-components-switch | 1 | 22 | covered |
| react-aria-components-table--example | React Aria | react-aria-components-table | 24 | 51 | covered |
| react-aria-components-tabs--example | React Aria | react-aria-components-tabs | 12 | 80 | covered |
| react-aria-components-taggroup--example | React Aria | react-aria-components-taggroup | 6 | 58 | covered |
| react-aria-components-textfield--example | React Aria | react-aria-components-textfield | 1 | 61 | covered |
| react-aria-components-timefield--example | React Aria | react-aria-components-timefield | 1 | 32 | covered |
| react-aria-components-toast--example | React Aria | react-aria-components-toast | 39 | 73 | covered |
| react-aria-components-togglebutton--example | React Aria | react-aria-components-togglebutton | 1 | 32 | covered |
| react-aria-components-togglebuttongroup--example | React Aria | react-aria-components-togglebuttongroup | 5 | 49 | covered |
| react-aria-components-tokenfield--example | React Aria | react-aria-components-tokenfield | 9 | 50 | covered |
| react-aria-components-tokenfield--auto-tokenize | React Aria | react-aria-components-tokenfield | 9 | 91 | covered |
| react-aria-components-tokenfield--tag-field | React Aria | react-aria-components-tokenfield | 10 | 62 | covered |
| react-aria-components-toolbar--example | React Aria | react-aria-components-toolbar | 21 | 41 | covered |
| react-aria-components-tooltip--example | React Aria | react-aria-components-tooltip | 6 | 25 | covered |
| react-aria-components-tree--example | React Aria | react-aria-components-tree | 17 | 58 | covered |
| react-aria-components-wizard--example | React Aria | react-aria-components-wizard | 19 | 52 | covered |
| react-aria-hooks-breadcrumbs--example | React Aria | react-aria-hooks-breadcrumbs | 5 | 57 | covered |
| react-aria-hooks-button--example | React Aria | react-aria-hooks-button | 1 | 44 | covered |
| react-aria-hooks-calendar--example | React Aria | react-aria-hooks-calendar | 1 | 36 | covered |
| react-aria-hooks-checkbox--example | React Aria | react-aria-hooks-checkbox | 1 | 32 | covered |
| react-aria-hooks-checkboxgroup--example | React Aria | react-aria-hooks-checkboxgroup | 5 | 52 | covered |
| react-aria-hooks-colorarea--example | React Aria | react-aria-hooks-colorarea | 8 | 35 | covered |
| react-aria-hooks-colorfield--example | React Aria | react-aria-hooks-colorfield | 1 | 51 | covered |
| react-aria-hooks-colorslider--example | React Aria | react-aria-hooks-colorslider | 8 | 21 | covered |
| react-aria-hooks-colorswatch--example | React Aria | react-aria-hooks-colorswatch | 1 | 29 | covered |
| react-aria-hooks-colorwheel--example | React Aria | react-aria-hooks-colorwheel | 1 | 48 | covered |
| react-aria-hooks-datefield--example | React Aria | react-aria-hooks-datefield | 1 | 32 | covered |
| react-aria-hooks-disclosure--example | React Aria | react-aria-hooks-disclosure | 3 | 40 | covered |
| react-aria-hooks-gridlist--example | React Aria | react-aria-hooks-gridlist | 24 | 53 | covered |
| react-aria-hooks-link--example | React Aria | react-aria-hooks-link | 3 | 67 | covered |
| react-aria-hooks-listbox--example | React Aria | react-aria-hooks-listbox | 8 | 61 | covered |
| react-aria-hooks-meter--example | React Aria | react-aria-hooks-meter | 1 | 42 | covered |
| react-aria-hooks-numberfield--example | React Aria | react-aria-hooks-numberfield | 1 | 31 | covered |
| react-aria-hooks-progressbar--example | React Aria | react-aria-hooks-progressbar | 1 | 43 | covered |
| react-aria-hooks-radiogroup--example | React Aria | react-aria-hooks-radiogroup | 5 | 46 | covered |
| react-aria-hooks-rangecalendar--example | React Aria | react-aria-hooks-rangecalendar | 1 | 41 | covered |
| react-aria-hooks-searchfield--example | React Aria | react-aria-hooks-searchfield | 1 | 30 | covered |
| react-aria-hooks-separator--example | React Aria | react-aria-hooks-separator | 7 | 15 | covered |
| react-aria-hooks-slider--example | React Aria | react-aria-hooks-slider | 8 | 32 | covered |
| react-aria-hooks-switch--example | React Aria | react-aria-hooks-switch | 1 | 22 | covered |
| react-aria-hooks-table--example | React Aria | react-aria-hooks-table | 33 | 37 | covered |
| react-aria-hooks-tabs--example | React Aria | react-aria-hooks-tabs | 11 | 50 | covered |
| react-aria-hooks-taggroup--example | React Aria | react-aria-hooks-taggroup | 6 | 58 | covered |
| react-aria-hooks-textfield--example | React Aria | react-aria-hooks-textfield | 1 | 26 | covered |
| react-aria-hooks-timefield--example | React Aria | react-aria-hooks-timefield | 1 | 32 | covered |
| react-aria-hooks-toast--example | React Aria | react-aria-hooks-toast | 1 | 17 | covered |
| react-aria-hooks-togglebutton--example | React Aria | react-aria-hooks-togglebutton | 1 | 32 | covered |
| react-aria-hooks-togglebuttongroup--example | React Aria | react-aria-hooks-togglebuttongroup | 5 | 49 | covered |
| react-aria-hooks-toolbar--example | React Aria | react-aria-hooks-toolbar | 5 | 44 | covered |
| abmex-tokens-color--roles | ABMEX/Tokens | abmex-tokens-color | 30 | 74 | covered (was unformatted; Prettier fixes it) |
| abmex-tokens-color--text-on-surfaces | ABMEX/Tokens | abmex-tokens-color | 41 | 75 | covered (was unformatted; Prettier fixes it) |
| abmex-tokens-typography--families | ABMEX/Tokens | abmex-tokens-typography | 31 | 54 | covered |
| abmex-tokens-typography--scale | ABMEX/Tokens | abmex-tokens-typography | 90 | 80 | covered (was unformatted; Prettier fixes it) |
| abmex-tokens-motion--durations | ABMEX/Tokens | abmex-tokens-motion | 42 | 80 | covered (was unformatted; Prettier fixes it) |
| abmex-tokens-motion--easings | ABMEX/Tokens | abmex-tokens-motion | 38 | 77 | covered (was unformatted; Prettier fixes it) |
| abmex-tokens-motion--named-animations | ABMEX/Tokens | abmex-tokens-motion | 64 | 121 | covered (was unformatted; Prettier fixes it) |
| abmex-tokens-scale--spacing | ABMEX/Tokens | abmex-tokens-scale | 125 | 58 | covered |
| abmex-tokens-scale--radius | ABMEX/Tokens | abmex-tokens-scale | 81 | 75 | covered |
| abmex-tokens-scale--borders-and-shadows | ABMEX/Tokens | abmex-tokens-scale | 116 | 81 | covered |
| abmex-tokens-stacking--layers | ABMEX/Tokens | abmex-tokens-stacking | 61 | 78 | covered (was unformatted; Prettier fixes it) |
| abmex-tokens-opacity--opacity | ABMEX/Tokens | abmex-tokens-opacity | 73 | 49 | covered |
| abmex-theme-modes--side-by-side | ABMEX/Theme | abmex-theme-modes | 15 | 42 | covered |
| abmex-theme-modes--nested-flip | ABMEX/Theme | abmex-theme-modes | 25 | 84 | covered |
| abmex-theme-families--side-by-side | ABMEX/Theme | abmex-theme-families | 15 | 49 | covered |
| abmex-theme-theme-controller--toggle-and-slider | ABMEX/Theme | abmex-theme-theme-controller | 1 | 45 | covered |
| abmex-theme-theme-editor--editor-with-preview | ABMEX/Theme | abmex-theme-theme-editor | 1 | 32 | covered |
| abmex-theme-theme-editor--color-system-picker | ABMEX/Theme | abmex-theme-theme-editor | 4 | 39 | covered |
| abmex-ui-appfooter--default | ABMEX/UI | abmex-ui-appfooter | 1 | 29 | covered |
| abmex-ui-appfooter--branch-build | ABMEX/UI | abmex-ui-appfooter | 1 | 47 | covered |
| abmex-ui-appfooter--empty-version | ABMEX/UI | abmex-ui-appfooter | 1 | 24 | covered |
| abmex-ui-approotlayoutcontainer--default | ABMEX/UI | abmex-ui-approotlayoutcontainer | 15 | 42 | covered |
| abmex-ui-approotlayoutcontainer--row | ABMEX/UI | abmex-ui-approotlayoutcontainer | 15 | 42 | covered |
| abmex-ui-approvalrequest--default | ABMEX/UI | abmex-ui-approvalrequest | 7 | 42 | covered |
| abmex-ui-approvalrequest--custom-labels | ABMEX/UI | abmex-ui-approvalrequest | 9 | 48 | covered |
| abmex-ui-approvalrequest--long-payload | ABMEX/UI | abmex-ui-approvalrequest | 18 | 80 | covered |
| abmex-ui-approvalrequest--custom-actions | ABMEX/UI | abmex-ui-approvalrequest | 8 | 42 | covered |
| abmex-ui-baselayoutcontainer--default | ABMEX/UI | abmex-ui-baselayoutcontainer | 38 | 42 | covered |
| abmex-ui-baselayoutcontainer--column | ABMEX/UI | abmex-ui-baselayoutcontainer | 38 | 42 | covered |
| abmex-ui-baselayoutcontainer--grid | ABMEX/UI | abmex-ui-baselayoutcontainer | 13 | 68 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-baselayoutcontainer--block | ABMEX/UI | abmex-ui-baselayoutcontainer | 36 | 42 | covered |
| abmex-ui-bodylayoutcontainer--default | ABMEX/UI | abmex-ui-bodylayoutcontainer | 15 | 40 | covered |
| abmex-ui-bodylayoutcontainer--row | ABMEX/UI | abmex-ui-bodylayoutcontainer | 15 | 40 | covered |
| abmex-ui-button--default | ABMEX/UI | abmex-ui-button | 10 | 21 | covered |
| abmex-ui-button--variants | ABMEX/UI | abmex-ui-button | 31 | 36 | covered |
| abmex-ui-button--sizes | ABMEX/UI | abmex-ui-button | 32 | 36 | covered |
| abmex-ui-button--disabled | ABMEX/UI | abmex-ui-button | 10 | 21 | covered |
| abmex-ui-button--as-link | ABMEX/UI | abmex-ui-button | 3 | 44 | covered |
| abmex-ui-button--state-children | ABMEX/UI | abmex-ui-button | 8 | 21 | covered |
| abmex-ui-buttongroup--default | ABMEX/UI | abmex-ui-buttongroup | 11 | 56 | covered |
| abmex-ui-buttongroup--spaced | ABMEX/UI | abmex-ui-buttongroup | 11 | 56 | covered |
| abmex-ui-buttongroup--with-tab-controls | ABMEX/UI | abmex-ui-buttongroup | 27 | 57 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-codeblock--default | ABMEX/UI | abmex-ui-codeblock | 9 | 77 | covered |
| abmex-ui-codeblock--json | ABMEX/UI | abmex-ui-codeblock | 11 | 28 | covered |
| abmex-ui-codeblock--shell | ABMEX/UI | abmex-ui-codeblock | 6 | 21 | covered |
| abmex-ui-codeblock--no-language | ABMEX/UI | abmex-ui-codeblock | 5 | 41 | covered |
| abmex-ui-codeblock--long-lines | ABMEX/UI | abmex-ui-codeblock | 4 | 317 | covered |
| abmex-ui-colorsystem--default | ABMEX/UI | abmex-ui-colorsystem | 1 | 63 | covered |
| abmex-ui-colorsystem--rose | ABMEX/UI | abmex-ui-colorsystem | 1 | 63 | covered |
| abmex-ui-colorsystem--amber | ABMEX/UI | abmex-ui-colorsystem | 1 | 62 | covered |
| abmex-ui-colorsystem--all-families | ABMEX/UI | abmex-ui-colorsystem | 13 | 66 | covered |
| abmex-ui-componentdefaultsprovider--default | ABMEX/UI | abmex-ui-componentdefaultsprovider | 34 | 47 | covered |
| abmex-ui-componentdefaultsprovider--nested | ABMEX/UI | abmex-ui-componentdefaultsprovider | 16 | 72 | covered |
| abmex-ui-componentdefaultsprovider--no-provider | ABMEX/UI | abmex-ui-componentdefaultsprovider | 3 | 67 | covered |
| abmex-ui-copybutton--default | ABMEX/UI | abmex-ui-copybutton | 8 | 28 | covered |
| abmex-ui-copybutton--icon-only | ABMEX/UI | abmex-ui-copybutton | 8 | 28 | covered |
| abmex-ui-copybutton--long-confirmation | ABMEX/UI | abmex-ui-copybutton | 8 | 35 | covered |
| abmex-ui-copybutton--copy-fails | ABMEX/UI | abmex-ui-copybutton | 8 | 28 | covered |
| abmex-ui-copycommandcallout--default | ABMEX/UI | abmex-ui-copycommandcallout | 23 | 94 | covered |
| abmex-ui-copycommandcallout--compact | ABMEX/UI | abmex-ui-copycommandcallout | 23 | 94 | covered |
| abmex-ui-copycommandcallout--single-command | ABMEX/UI | abmex-ui-copycommandcallout | 19 | 94 | covered |
| abmex-ui-copycommandcallout--with-links | ABMEX/UI | abmex-ui-copycommandcallout | 33 | 94 | covered |
| abmex-ui-copycommandcallout--statuses | ABMEX/UI | abmex-ui-copycommandcallout | 94 | 94 | covered |
| abmex-ui-cornerremovebutton--default | ABMEX/UI | abmex-ui-cornerremovebutton | 3 | 68 | covered |
| abmex-ui-cornerremovebutton--pressed | ABMEX/UI | abmex-ui-cornerremovebutton | 3 | 74 | covered |
| abmex-ui-cornerremovebutton--custom-glyph | ABMEX/UI | abmex-ui-cornerremovebutton | 5 | 67 | covered |
| abmex-ui-errorboundary--default | ABMEX/UI | abmex-ui-errorboundary | 12 | 59 | covered |
| abmex-ui-errorboundary--healthy-children | ABMEX/UI | abmex-ui-errorboundary | 9 | 53 | covered |
| abmex-ui-filelist--default | ABMEX/UI | abmex-ui-filelist | 34 | 32 | covered |
| abmex-ui-filelist--loading | ABMEX/UI | abmex-ui-filelist | 35 | 32 | covered |
| abmex-ui-filelist--load-error | ABMEX/UI | abmex-ui-filelist | 35 | 47 | covered |
| abmex-ui-filelist--empty | ABMEX/UI | abmex-ui-filelist | 6 | 26 | covered |
| abmex-ui-filelist--downloading-one | ABMEX/UI | abmex-ui-filelist | 36 | 35 | covered |
| abmex-ui-filelist--downloading-all | ABMEX/UI | abmex-ui-filelist | 36 | 32 | covered |
| abmex-ui-filelist--action-error | ABMEX/UI | abmex-ui-filelist | 35 | 57 | covered |
| abmex-ui-filelist--read-only | ABMEX/UI | abmex-ui-filelist | 33 | 32 | covered |
| abmex-ui-filelist--many-files | ABMEX/UI | abmex-ui-filelist | 4 | 119 | covered |
| abmex-ui-headerlayoutcontainer--default | ABMEX/UI | abmex-ui-headerlayoutcontainer | 15 | 40 | covered |
| abmex-ui-headerlayoutcontainer--row | ABMEX/UI | abmex-ui-headerlayoutcontainer | 15 | 40 | covered |
| abmex-ui-icon--default | ABMEX/UI | abmex-ui-icon | 8 | 18 | covered |
| abmex-ui-icon--sizes | ABMEX/UI | abmex-ui-icon | 17 | 72 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-icon--decorative | ABMEX/UI | abmex-ui-icon | 7 | 15 | covered |
| abmex-ui-iconbutton--default | ABMEX/UI | abmex-ui-iconbutton | 10 | 21 | covered |
| abmex-ui-iconbutton--variants | ABMEX/UI | abmex-ui-iconbutton | 34 | 36 | covered |
| abmex-ui-iconbutton--disabled | ABMEX/UI | abmex-ui-iconbutton | 11 | 21 | covered |
| abmex-ui-imagegallery--default | ABMEX/UI | abmex-ui-imagegallery | 18 | 740 | covered |
| abmex-ui-imagegallery--with-unavailable | ABMEX/UI | abmex-ui-imagegallery | 10 | 737 | covered |
| abmex-ui-imagegallery--single | ABMEX/UI | abmex-ui-imagegallery | 6 | 735 | covered |
| abmex-ui-imagegallery--empty | ABMEX/UI | abmex-ui-imagegallery | 1 | 16 | covered |
| abmex-ui-imagetile--default | ABMEX/UI | abmex-ui-imagetile | 4 | 523 | covered |
| abmex-ui-imagetile--with-badge | ABMEX/UI | abmex-ui-imagetile | 5 | 523 | covered |
| abmex-ui-imagetile--muted | ABMEX/UI | abmex-ui-imagetile | 24 | 523 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-imagetile--unavailable | ABMEX/UI | abmex-ui-imagetile | 1 | 33 | covered |
| abmex-ui-imagetile--custom-placeholder | ABMEX/UI | abmex-ui-imagetile | 1 | 73 | covered |
| abmex-ui-inputlayoutcontainer--default | ABMEX/UI | abmex-ui-inputlayoutcontainer | 15 | 46 | covered |
| abmex-ui-inputlayoutcontainer--row | ABMEX/UI | abmex-ui-inputlayoutcontainer | 15 | 46 | covered |
| abmex-ui-jsonconfigeditor--default | ABMEX/UI | abmex-ui-jsonconfigeditor | 24 | 38 | covered |
| abmex-ui-jsonconfigeditor--empty | ABMEX/UI | abmex-ui-jsonconfigeditor | 12 | 32 | covered |
| abmex-ui-jsonconfigeditor--invalid | ABMEX/UI | abmex-ui-jsonconfigeditor | 16 | 32 | covered |
| abmex-ui-jsonconfigeditor--schema-error | ABMEX/UI | abmex-ui-jsonconfigeditor | 24 | 75 | covered |
| abmex-ui-jsonconfigeditor--loading | ABMEX/UI | abmex-ui-jsonconfigeditor | 12 | 32 | covered |
| abmex-ui-jsonconfigeditor--compact | ABMEX/UI | abmex-ui-jsonconfigeditor | 24 | 38 | covered |
| abmex-ui-jsoninspectorrow--default | ABMEX/UI | abmex-ui-jsoninspectorrow | 14 | 37 | covered |
| abmex-ui-jsoninspectorrow--no-sublabel | ABMEX/UI | abmex-ui-jsoninspectorrow | 7 | 32 | covered |
| abmex-ui-jsoninspectorrow--primitive | ABMEX/UI | abmex-ui-jsoninspectorrow | 1 | 44 | covered |
| abmex-ui-jsoninspectorrow--nested | ABMEX/UI | abmex-ui-jsoninspectorrow | 29 | 39 | covered |
| abmex-ui-jsoninspectorrow--timeline | ABMEX/UI | abmex-ui-jsoninspectorrow | 17 | 70 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-layoutcontainer--default | ABMEX/UI | abmex-ui-layoutcontainer | 17 | 62 | covered |
| abmex-ui-layoutcontainer--app-shell | ABMEX/UI | abmex-ui-layoutcontainer | 24 | 57 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-layoutcontainer--row | ABMEX/UI | abmex-ui-layoutcontainer | 17 | 62 | covered |
| abmex-ui-markdownrenderer--default | ABMEX/UI | abmex-ui-markdownrenderer | 28 | 114 | covered |
| abmex-ui-markdownrenderer--plain-text | ABMEX/UI | abmex-ui-markdownrenderer | 1 | 69 | covered |
| abmex-ui-markdownrenderer--inline-code | ABMEX/UI | abmex-ui-markdownrenderer | 1 | 77 | covered |
| abmex-ui-markdownrenderer--code-blocks | ABMEX/UI | abmex-ui-markdownrenderer | 14 | 46 | covered |
| abmex-ui-markdownrenderer--custom-links | ABMEX/UI | abmex-ui-markdownrenderer | 5 | 90 | covered |
| abmex-ui-markdownrenderer--wide-table | ABMEX/UI | abmex-ui-markdownrenderer | 5 | 123 | covered |
| abmex-ui-markdownrenderer--empty | ABMEX/UI | abmex-ui-markdownrenderer | 1 | 31 | covered |
| abmex-ui-overlaylayoutcontainer--default | ABMEX/UI | abmex-ui-overlaylayoutcontainer | 15 | 41 | covered |
| abmex-ui-overlaylayoutcontainer--row | ABMEX/UI | abmex-ui-overlaylayoutcontainer | 15 | 41 | covered |
| abmex-ui-scrollabletabstrip--default | ABMEX/UI | abmex-ui-scrollabletabstrip | 43 | 31 | covered |
| abmex-ui-scrollabletabstrip--few-tabs | ABMEX/UI | abmex-ui-scrollabletabstrip | 19 | 31 | covered |
| abmex-ui-scrollabletabstrip--active-at-end | ABMEX/UI | abmex-ui-scrollabletabstrip | 43 | 31 | covered |
| abmex-ui-scrollabletabstrip--with-adornments | ABMEX/UI | abmex-ui-scrollabletabstrip | 82 | 46 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-scrollabletabstrip--wide | ABMEX/UI | abmex-ui-scrollabletabstrip | 20 | 31 | covered |
| abmex-ui-scrollresumebutton--default | ABMEX/UI | abmex-ui-scrollresumebutton | 1 | 41 | covered |
| abmex-ui-scrollresumebutton--custom-label | ABMEX/UI | abmex-ui-scrollresumebutton | 1 | 66 | covered |
| abmex-ui-secretkeyinput--default | ABMEX/UI | abmex-ui-secretkeyinput | 10 | 30 | covered |
| abmex-ui-secretkeyinput--empty | ABMEX/UI | abmex-ui-secretkeyinput | 10 | 27 | covered |
| abmex-ui-secretkeyinput--revealed | ABMEX/UI | abmex-ui-secretkeyinput | 10 | 30 | covered |
| abmex-ui-secretkeyinput--with-help-link | ABMEX/UI | abmex-ui-secretkeyinput | 14 | 36 | covered |
| abmex-ui-secretkeyinput--disabled | ABMEX/UI | abmex-ui-secretkeyinput | 10 | 30 | covered |
| abmex-ui-secretslist--default | ABMEX/UI | abmex-ui-secretslist | 5 | 68 | covered |
| abmex-ui-secretslist--empty | ABMEX/UI | abmex-ui-secretslist | 1 | 60 | covered |
| abmex-ui-secretslist--many-items | ABMEX/UI | abmex-ui-secretslist | 16 | 24 | covered |
| abmex-ui-secretslist--slow-save | ABMEX/UI | abmex-ui-secretslist | 6 | 68 | covered |
| abmex-ui-segmentedcontrol--default | ABMEX/UI | abmex-ui-segmentedcontrol | 21 | 26 | covered |
| abmex-ui-segmentedcontrol--sizes | ABMEX/UI | abmex-ui-segmentedcontrol | 72 | 36 | covered |
| abmex-ui-segmentedcontrol--disabled | ABMEX/UI | abmex-ui-segmentedcontrol | 21 | 26 | covered |
| abmex-ui-segmentedcontrol--numeric-options | ABMEX/UI | abmex-ui-segmentedcontrol | 25 | 27 | covered |
| abmex-ui-segmentedcontrol--many-options | ABMEX/UI | abmex-ui-segmentedcontrol | 39 | 25 | covered |
| abmex-ui-settingsfield--default | ABMEX/UI | abmex-ui-settingsfield | 13 | 56 | covered |
| abmex-ui-settingsfield--without-description | ABMEX/UI | abmex-ui-settingsfield | 10 | 42 | covered |
| abmex-ui-settingsfield--rich-label | ABMEX/UI | abmex-ui-settingsfield | 19 | 68 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-settingsfields--default | ABMEX/UI | abmex-ui-settingsfields | 91 | 73 | covered |
| abmex-ui-settingsfields--interactive | ABMEX/UI | abmex-ui-settingsfields | 1 | 42 | covered |
| abmex-ui-settingsfields--disabled | ABMEX/UI | abmex-ui-settingsfields | 1 | 51 | covered |
| abmex-ui-settingsfields--empty | ABMEX/UI | abmex-ui-settingsfields | 8 | 34 | covered |
| abmex-ui-settingslist--default | ABMEX/UI | abmex-ui-settingslist | 24 | 60 | covered |
| abmex-ui-settingslist--single-item | ABMEX/UI | abmex-ui-settingslist | 14 | 60 | covered |
| abmex-ui-settingslist--many-items | ABMEX/UI | abmex-ui-settingslist | 69 | 60 | covered |
| abmex-ui-settingsmodal--default | ABMEX/UI | abmex-ui-settingsmodal | 21 | 24 | covered |
| abmex-ui-settingsmodal--servers-tab | ABMEX/UI | abmex-ui-settingsmodal | 21 | 24 | covered |
| abmex-ui-settingsmodal--many-tabs | ABMEX/UI | abmex-ui-settingsmodal | 41 | 26 | covered |
| abmex-ui-settingsmodal--custom-title | ABMEX/UI | abmex-ui-settingsmodal | 22 | 36 | covered |
| abmex-ui-settingsmodal--closed | ABMEX/UI | abmex-ui-settingsmodal | 21 | 24 | covered |
| abmex-ui-settingsrow--default | ABMEX/UI | abmex-ui-settingsrow | 14 | 58 | covered |
| abmex-ui-settingsrow--without-trailing | ABMEX/UI | abmex-ui-settingsrow | 14 | 58 | covered |
| abmex-ui-settingsrow--with-action | ABMEX/UI | abmex-ui-settingsrow | 29 | 43 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-settingsrow--long-content | ABMEX/UI | abmex-ui-settingsrow | 19 | 81 | covered |
| abmex-ui-settingssection--default | ABMEX/UI | abmex-ui-settingssection | 20 | 86 | covered |
| abmex-ui-settingssection--without-description | ABMEX/UI | abmex-ui-settingssection | 17 | 58 | covered |
| abmex-ui-settingssection--stacked | ABMEX/UI | abmex-ui-settingssection | 27 | 64 | covered |
| abmex-ui-splashloader--default | ABMEX/UI | abmex-ui-splashloader | 10 | 38 | covered |
| abmex-ui-splashloader--custom-label | ABMEX/UI | abmex-ui-splashloader | 10 | 49 | covered |
| abmex-ui-statusdot--default | ABMEX/UI | abmex-ui-statusdot | 1 | 46 | covered |
| abmex-ui-statusdot--tones | ABMEX/UI | abmex-ui-statusdot | 25 | 77 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-statusdot--pulsing | ABMEX/UI | abmex-ui-statusdot | 1 | 53 | covered |
| abmex-ui-statusdot--decorative | ABMEX/UI | abmex-ui-statusdot | 1 | 28 | covered |
| abmex-ui-systemnoticerow--default | ABMEX/UI | abmex-ui-systemnoticerow | 1 | 53 | covered |
| abmex-ui-systemnoticerow--truncated | ABMEX/UI | abmex-ui-systemnoticerow | 3 | 58 | covered |
| abmex-ui-systemnoticerow--in-conversation | ABMEX/UI | abmex-ui-systemnoticerow | 10 | 71 | covered |
| abmex-ui-tabs--default | ABMEX/UI | abmex-ui-tabs | 6 | 26 | covered |
| abmex-ui-tabs--rail | ABMEX/UI | abmex-ui-tabs | 6 | 26 | covered |
| abmex-ui-tabs--compact | ABMEX/UI | abmex-ui-tabs | 6 | 26 | covered |
| abmex-ui-tabs--disabled-tab | ABMEX/UI | abmex-ui-tabs | 26 | 51 | covered |
| abmex-ui-tabs--with-switcher-and-orientation-toggle | ABMEX/UI | abmex-ui-tabs | 50 | 74 | covered (was unformatted; Prettier fixes it) |
| abmex-ui-tabs--rename-and-chip | ABMEX/UI | abmex-ui-tabs | 18 | 70 | covered |
| abmex-ui-tasklist--default | ABMEX/UI | abmex-ui-tasklist | 29 | 51 | covered |
| abmex-ui-tasklist--all-pending | ABMEX/UI | abmex-ui-tasklist | 29 | 51 | covered |
| abmex-ui-tasklist--all-done | ABMEX/UI | abmex-ui-tasklist | 29 | 51 | covered |
| abmex-ui-tasklist--custom-items | ABMEX/UI | abmex-ui-tasklist | 35 | 51 | covered |
| abmex-ui-tasklist--long-text | ABMEX/UI | abmex-ui-tasklist | 14 | 201 | covered |
| abmex-ui-text--default | ABMEX/UI | abmex-ui-text | 8 | 30 | covered |
| abmex-ui-text--tones | ABMEX/UI | abmex-ui-text | 11 | 79 | covered |
| abmex-ui-text--truncated | ABMEX/UI | abmex-ui-text | 15 | 77 | covered |
| abmex-ui-text--as-heading | ABMEX/UI | abmex-ui-text | 7 | 47 | covered |
| abmex-ui-text--unstyled | ABMEX/UI | abmex-ui-text | 8 | 40 | covered |
| abmex-ui-themeeditorbutton--default | ABMEX/UI | abmex-ui-themeeditorbutton | 1 | 72 | covered |
| abmex-ui-themeeditorbutton--open | ABMEX/UI | abmex-ui-themeeditorbutton | 1 | 64 | covered |
| abmex-ui-themeeditorbutton--custom-label | ABMEX/UI | abmex-ui-themeeditorbutton | 1 | 65 | covered |
| abmex-ui-themeeditorpanel--default | ABMEX/UI | abmex-ui-themeeditorpanel | 21 | 71 | covered |
| abmex-ui-themeeditorpanel--custom-theme-active | ABMEX/UI | abmex-ui-themeeditorpanel | 21 | 71 | covered |
| abmex-ui-themeeditorpanel--with-overrides | ABMEX/UI | abmex-ui-themeeditorpanel | 21 | 71 | covered |
| abmex-ui-themeeditorpanel--many-themes | ABMEX/UI | abmex-ui-themeeditorpanel | 21 | 71 | covered |
| abmex-ui-themeeditorpanel--saving | ABMEX/UI | abmex-ui-themeeditorpanel | 21 | 71 | covered |
| abmex-ui-themeeditorpanel--not-saved | ABMEX/UI | abmex-ui-themeeditorpanel | 21 | 71 | covered |
| abmex-ui-themetoggle--default | ABMEX/UI | abmex-ui-themetoggle | 7 | 25 | covered |
| abmex-ui-themetoggle--light | ABMEX/UI | abmex-ui-themetoggle | 7 | 25 | covered |
| abmex-ui-themetoggle--transitioning | ABMEX/UI | abmex-ui-themetoggle | 7 | 21 | covered |
| abmex-ui-themetoggle--large | ABMEX/UI | abmex-ui-themetoggle | 7 | 25 | covered |
| abmex-ui-themetoggle--interactive | ABMEX/UI | abmex-ui-themetoggle | 7 | 25 | covered |
| abmex-ui-themetransitionslider--default | ABMEX/UI | abmex-ui-themetransitionslider | 1 | 62 | covered |
| abmex-ui-themetransitionslider--fast | ABMEX/UI | abmex-ui-themetransitionslider | 1 | 62 | covered |
| abmex-ui-themetransitionslider--custom-label | ABMEX/UI | abmex-ui-themetransitionslider | 5 | 27 | covered |
| abmex-ui-themetransitionslider--controlled | ABMEX/UI | abmex-ui-themetransitionslider | 11 | 64 | covered |
| abmex-ui-hooks-usebuttonbehavior--default | ABMEX/UI | abmex-ui-hooks-usebuttonbehavior | 1 | 47 | covered |
| abmex-ui-hooks-usebuttonbehavior--disabled | ABMEX/UI | abmex-ui-hooks-usebuttonbehavior | 1 | 39 | covered |
| abmex-ui-hooks-useoverflowedges--default | ABMEX/UI | abmex-ui-hooks-useoverflowedges | 1 | 20 | covered |
| abmex-ui-hooks-useoverflowedges--vertical | ABMEX/UI | abmex-ui-hooks-useoverflowedges | 1 | 20 | covered |
| abmex-ui-hooks-usereadlinekeys--default | ABMEX/UI | abmex-ui-hooks-usereadlinekeys | 1 | 65 | covered |
| abmex-ui-hooks-usereadlinekeys--empty | ABMEX/UI | abmex-ui-hooks-usereadlinekeys | 1 | 22 | covered |
| abmex-ui-hooks-usetabindent--default | ABMEX/UI | abmex-ui-hooks-usetabindent | 1 | 22 | covered |
| abmex-ui-hooks-usetabindent--four-spaces | ABMEX/UI | abmex-ui-hooks-usetabindent | 1 | 22 | covered |
| abmex-ui-v2-breadcrumbs--default | ABMEX/UI-v2 | abmex-ui-v2-breadcrumbs | 11 | 49 | covered |
| abmex-ui-v2-button--default | ABMEX/UI-v2 | abmex-ui-v2-button | 10 | 20 | covered |
| abmex-ui-v2-button--variants | ABMEX/UI-v2 | abmex-ui-v2-button | 37 | 36 | covered |
| abmex-ui-v2-button--sizes | ABMEX/UI-v2 | abmex-ui-v2-button | 38 | 36 | covered |
| abmex-ui-v2-button--disabled | ABMEX/UI-v2 | abmex-ui-v2-button | 10 | 20 | covered |
| abmex-ui-v2-button--unstyled | ABMEX/UI-v2 | abmex-ui-v2-button | 10 | 20 | covered |
| abmex-ui-v2-button--render-prop | ABMEX/UI-v2 | abmex-ui-v2-button | 11 | 26 | covered |
| abmex-ui-v2-button--recipe-on-link | ABMEX/UI-v2 | abmex-ui-v2-button | 6 | 305 | covered |
| abmex-ui-v2-calendar--default | ABMEX/UI-v2 | abmex-ui-v2-calendar | 13 | 72 | covered |
| abmex-ui-v2-checkbox--default | ABMEX/UI-v2 | abmex-ui-v2-checkbox | 8 | 25 | covered |
| abmex-ui-v2-checkbox--indeterminate | ABMEX/UI-v2 | abmex-ui-v2-checkbox | 8 | 24 | covered |
| abmex-ui-v2-checkbox--disabled | ABMEX/UI-v2 | abmex-ui-v2-checkbox | 9 | 25 | covered |
| abmex-ui-v2-checkbox--box-slot-props | ABMEX/UI-v2 | abmex-ui-v2-checkbox | 11 | 25 | covered |
| abmex-ui-v2-checkboxgroup--default | ABMEX/UI-v2 | abmex-ui-v2-checkboxgroup | 14 | 59 | covered |
| abmex-ui-v2-codeblock--default | ABMEX/UI-v2 | abmex-ui-v2-codeblock | 10 | 58 | covered |
| abmex-ui-v2-codeblock--long-line | ABMEX/UI-v2 | abmex-ui-v2-codeblock | 5 | 139 | covered |
| abmex-ui-v2-colorarea--default | ABMEX/UI-v2 | abmex-ui-v2-colorarea | 9 | 40 | covered |
| abmex-ui-v2-colorfield--default | ABMEX/UI-v2 | abmex-ui-v2-colorfield | 11 | 76 | covered |
| abmex-ui-v2-colorslider--default | ABMEX/UI-v2 | abmex-ui-v2-colorslider | 15 | 44 | covered |
| abmex-ui-v2-colorslider--alpha | ABMEX/UI-v2 | abmex-ui-v2-colorslider | 15 | 44 | covered |
| abmex-ui-v2-colorswatch--default | ABMEX/UI-v2 | abmex-ui-v2-colorswatch | 1 | 48 | covered |
| abmex-ui-v2-colorswatch--transparent | ABMEX/UI-v2 | abmex-ui-v2-colorswatch | 1 | 64 | covered |
| abmex-ui-v2-colorswatchpicker--default | ABMEX/UI-v2 | abmex-ui-v2-colorswatchpicker | 26 | 42 | covered |
| abmex-ui-v2-colorsystem--default | ABMEX/UI-v2 | abmex-ui-v2-colorsystem | 20 | 38 | covered |
| abmex-ui-v2-colorthumb--default | ABMEX/UI-v2 | abmex-ui-v2-colorthumb | 3 | 64 | covered |
| abmex-ui-v2-colorwheel--default | ABMEX/UI-v2 | abmex-ui-v2-colorwheel | 11 | 35 | covered |
| abmex-ui-v2-combobox--default | ABMEX/UI-v2 | abmex-ui-v2-combobox | 48 | 65 | covered |
| abmex-ui-v2-combobox--open-on-focus | ABMEX/UI-v2 | abmex-ui-v2-combobox | 48 | 65 | covered |
| abmex-ui-v2-copybutton--default | ABMEX/UI-v2 | abmex-ui-v2-copybutton | 10 | 31 | covered |
| abmex-ui-v2-datefield--default | ABMEX/UI-v2 | abmex-ui-v2-datefield | 11 | 76 | covered |
| abmex-ui-v2-dateinput--default | ABMEX/UI-v2 | abmex-ui-v2-dateinput | 3 | 42 | covered |
| abmex-ui-v2-datepicker--default | ABMEX/UI-v2 | abmex-ui-v2-datepicker | 19 | 78 | covered |
| abmex-ui-v2-daterangepicker--default | ABMEX/UI-v2 | abmex-ui-v2-daterangepicker | 25 | 76 | covered |
| abmex-ui-v2-dialog--in-modal | ABMEX/UI-v2 | abmex-ui-v2-dialog | 19 | 69 | covered |
| abmex-ui-v2-dialog--in-popover | ABMEX/UI-v2 | abmex-ui-v2-dialog | 6 | 46 | covered |
| abmex-ui-v2-disclosure--default | ABMEX/UI-v2 | abmex-ui-v2-disclosure | 14 | 53 | covered |
| abmex-ui-v2-disclosure--expanded | ABMEX/UI-v2 | abmex-ui-v2-disclosure | 14 | 53 | covered |
| abmex-ui-v2-disclosure--disabled | ABMEX/UI-v2 | abmex-ui-v2-disclosure | 14 | 53 | covered |
| abmex-ui-v2-disclosure--unstyled | ABMEX/UI-v2 | abmex-ui-v2-disclosure | 14 | 53 | covered |
| abmex-ui-v2-disclosure--controlled-from-outside | ABMEX/UI-v2 | abmex-ui-v2-disclosure | 26 | 70 | covered |
| abmex-ui-v2-disclosuregroup--default | ABMEX/UI-v2 | abmex-ui-v2-disclosuregroup | 34 | 66 | covered |
| abmex-ui-v2-disclosuregroup--multiple | ABMEX/UI-v2 | abmex-ui-v2-disclosuregroup | 34 | 66 | covered |
| abmex-ui-v2-dropzone--default | ABMEX/UI-v2 | abmex-ui-v2-dropzone | 11 | 43 | covered |
| abmex-ui-v2-errorboundary--default-fallback | ABMEX/UI-v2 | abmex-ui-v2-errorboundary | 6 | 53 | covered |
| abmex-ui-v2-fielderror--inside-an-invalid-field | ABMEX/UI-v2 | abmex-ui-v2-fielderror | 11 | 67 | covered |
| abmex-ui-v2-form--default | ABMEX/UI-v2 | abmex-ui-v2-form | 8 | 64 | covered |
| abmex-ui-v2-form--unstyled | ABMEX/UI-v2 | abmex-ui-v2-form | 8 | 56 | covered |
| abmex-ui-v2-gridlist--default | ABMEX/UI-v2 | abmex-ui-v2-gridlist | 22 | 56 | covered |
| abmex-ui-v2-gridlist--sections | ABMEX/UI-v2 | abmex-ui-v2-gridlist | 18 | 67 | covered |
| abmex-ui-v2-group--default | ABMEX/UI-v2 | abmex-ui-v2-group | 6 | 51 | covered |
| abmex-ui-v2-group--unstyled | ABMEX/UI-v2 | abmex-ui-v2-group | 6 | 51 | covered |
| abmex-ui-v2-header--default | ABMEX/UI-v2 | abmex-ui-v2-header | 1 | 46 | covered |
| abmex-ui-v2-heading--default | ABMEX/UI-v2 | abmex-ui-v2-heading | 3 | 46 | covered |
| abmex-ui-v2-heading--large-h-1 | ABMEX/UI-v2 | abmex-ui-v2-heading | 3 | 46 | covered |
| abmex-ui-v2-icon--default | ABMEX/UI-v2 | abmex-ui-v2-icon | 3 | 33 | covered |
| abmex-ui-v2-icon--named | ABMEX/UI-v2 | abmex-ui-v2-icon | 3 | 51 | covered |
| abmex-ui-v2-iconbutton--default | ABMEX/UI-v2 | abmex-ui-v2-iconbutton | 9 | 20 | covered |
| abmex-ui-v2-iconbutton--outline | ABMEX/UI-v2 | abmex-ui-v2-iconbutton | 9 | 20 | covered |
| abmex-ui-v2-input--default | ABMEX/UI-v2 | abmex-ui-v2-input | 7 | 23 | covered |
| abmex-ui-v2-input--disabled | ABMEX/UI-v2 | abmex-ui-v2-input | 7 | 23 | covered |
| abmex-ui-v2-input--unstyled | ABMEX/UI-v2 | abmex-ui-v2-input | 7 | 23 | covered |
| abmex-ui-v2-keyboard--default | ABMEX/UI-v2 | abmex-ui-v2-keyboard | 1 | 40 | covered |
| abmex-ui-v2-label--default | ABMEX/UI-v2 | abmex-ui-v2-label | 1 | 45 | covered |
| abmex-ui-v2-label--unstyled | ABMEX/UI-v2 | abmex-ui-v2-label | 1 | 37 | covered |
| abmex-ui-v2-layoutcontainer--default | ABMEX/UI-v2 | abmex-ui-v2-layoutcontainer | 13 | 40 | covered |
| abmex-ui-v2-layoutcontainer--column | ABMEX/UI-v2 | abmex-ui-v2-layoutcontainer | 13 | 40 | covered |
| abmex-ui-v2-link--default | ABMEX/UI-v2 | abmex-ui-v2-link | 3 | 64 | covered |
| abmex-ui-v2-link--unstyled | ABMEX/UI-v2 | abmex-ui-v2-link | 3 | 56 | covered |
| abmex-ui-v2-listbox--default | ABMEX/UI-v2 | abmex-ui-v2-listbox | 22 | 56 | covered |
| abmex-ui-v2-listbox--multiple | ABMEX/UI-v2 | abmex-ui-v2-listbox | 22 | 56 | covered |
| abmex-ui-v2-listbox--sections | ABMEX/UI-v2 | abmex-ui-v2-listbox | 21 | 56 | covered |
| abmex-ui-v2-markdownrenderer--default | ABMEX/UI-v2 | abmex-ui-v2-markdownrenderer | 22 | 117 | covered |
| abmex-ui-v2-markdownrenderer--host-links | ABMEX/UI-v2 | abmex-ui-v2-markdownrenderer | 6 | 94 | covered |
| abmex-ui-v2-menu--default | ABMEX/UI-v2 | abmex-ui-v2-menu | 25 | 68 | covered |
| abmex-ui-v2-menu--inline-checkable | ABMEX/UI-v2 | abmex-ui-v2-menu | 11 | 56 | covered |
| abmex-ui-v2-meter--default | ABMEX/UI-v2 | abmex-ui-v2-meter | 7 | 22 | covered |
| abmex-ui-v2-modal--default | ABMEX/UI-v2 | abmex-ui-v2-modal | 17 | 55 | covered |
| abmex-ui-v2-modal--overlay-slot-props | ABMEX/UI-v2 | abmex-ui-v2-modal | 22 | 55 | covered |
| abmex-ui-v2-navigationtree--default | ABMEX/UI-v2 | abmex-ui-v2-navigationtree | 24 | 64 | covered |
| abmex-ui-v2-numberfield--default | ABMEX/UI-v2 | abmex-ui-v2-numberfield | 17 | 52 | covered |
| abmex-ui-v2-numberfield--currency | ABMEX/UI-v2 | abmex-ui-v2-numberfield | 21 | 52 | covered |
| abmex-ui-v2-popover--default | ABMEX/UI-v2 | abmex-ui-v2-popover | 8 | 67 | covered |
| abmex-ui-v2-popover--top | ABMEX/UI-v2 | abmex-ui-v2-popover | 8 | 67 | covered |
| abmex-ui-v2-progressbar--default | ABMEX/UI-v2 | abmex-ui-v2-progressbar | 6 | 25 | covered |
| abmex-ui-v2-progressbar--indeterminate | ABMEX/UI-v2 | abmex-ui-v2-progressbar | 6 | 22 | covered |
| abmex-ui-v2-progresslist--default | ABMEX/UI-v2 | abmex-ui-v2-progresslist | 14 | 79 | covered |
| abmex-ui-v2-radiogroup--default | ABMEX/UI-v2 | abmex-ui-v2-radiogroup | 17 | 46 | covered |
| abmex-ui-v2-radiogroup--horizontal | ABMEX/UI-v2 | abmex-ui-v2-radiogroup | 17 | 46 | covered |
| abmex-ui-v2-rangecalendar--default | ABMEX/UI-v2 | abmex-ui-v2-rangecalendar | 15 | 70 | covered |
| abmex-ui-v2-resizabletablecontainer--default | ABMEX/UI-v2 | abmex-ui-v2-resizabletablecontainer | 22 | 63 | covered |
| abmex-ui-v2-searchfield--default | ABMEX/UI-v2 | abmex-ui-v2-searchfield | 17 | 61 | covered |
| abmex-ui-v2-searchfield--unstyled | ABMEX/UI-v2 | abmex-ui-v2-searchfield | 17 | 61 | covered |
| abmex-ui-v2-select--default | ABMEX/UI-v2 | abmex-ui-v2-select | 34 | 57 | covered |
| abmex-ui-v2-select--invalid | ABMEX/UI-v2 | abmex-ui-v2-select | 35 | 57 | covered |
| abmex-ui-v2-select--disabled | ABMEX/UI-v2 | abmex-ui-v2-select | 34 | 57 | covered |
| abmex-ui-v2-select--sections | ABMEX/UI-v2 | abmex-ui-v2-select | 27 | 73 | covered |
| abmex-ui-v2-selectionindicator--in-tabs | ABMEX/UI-v2 | abmex-ui-v2-selectionindicator | 21 | 78 | covered |
| abmex-ui-v2-separator--default | ABMEX/UI-v2 | abmex-ui-v2-separator | 12 | 57 | covered |
| abmex-ui-v2-separator--vertical | ABMEX/UI-v2 | abmex-ui-v2-separator | 12 | 55 | covered |
| abmex-ui-v2-sheet--default | ABMEX/UI-v2 | abmex-ui-v2-sheet | 19 | 57 | covered |
| abmex-ui-v2-sheet--from-right | ABMEX/UI-v2 | abmex-ui-v2-sheet | 19 | 57 | covered |
| abmex-ui-v2-slider--default | ABMEX/UI-v2 | abmex-ui-v2-slider | 17 | 37 | covered |
| abmex-ui-v2-slider--range | ABMEX/UI-v2 | abmex-ui-v2-slider | 17 | 36 | covered |
| abmex-ui-v2-statusdot--default | ABMEX/UI-v2 | abmex-ui-v2-statusdot | 1 | 77 | covered |
| abmex-ui-v2-statusdot--probing | ABMEX/UI-v2 | abmex-ui-v2-statusdot | 1 | 70 | covered |
| abmex-ui-v2-switch--default | ABMEX/UI-v2 | abmex-ui-v2-switch | 8 | 21 | covered |
| abmex-ui-v2-switch--on | ABMEX/UI-v2 | abmex-ui-v2-switch | 9 | 21 | covered |
| abmex-ui-v2-switch--disabled | ABMEX/UI-v2 | abmex-ui-v2-switch | 3 | 75 | covered |
| abmex-ui-v2-table--default | ABMEX/UI-v2 | abmex-ui-v2-table | 50 | 56 | covered |
| abmex-ui-v2-table--no-selection | ABMEX/UI-v2 | abmex-ui-v2-table | 47 | 56 | covered |
| abmex-ui-v2-tabs--default | ABMEX/UI-v2 | abmex-ui-v2-tabs | 18 | 74 | covered |
| abmex-ui-v2-tabs--vertical | ABMEX/UI-v2 | abmex-ui-v2-tabs | 18 | 74 | covered |
| abmex-ui-v2-tabs--unstyled | ABMEX/UI-v2 | abmex-ui-v2-tabs | 18 | 74 | covered |
| abmex-ui-v2-tabs--dynamic-items | ABMEX/UI-v2 | abmex-ui-v2-tabs | 48 | 48 | covered |
| abmex-ui-v2-taggroup--default | ABMEX/UI-v2 | abmex-ui-v2-taggroup | 22 | 68 | covered |
| abmex-ui-v2-taggroup--selectable | ABMEX/UI-v2 | abmex-ui-v2-taggroup | 22 | 72 | covered |
| abmex-ui-v2-text--default | ABMEX/UI-v2 | abmex-ui-v2-text | 3 | 63 | covered |
| abmex-ui-v2-text--muted | ABMEX/UI-v2 | abmex-ui-v2-text | 3 | 56 | covered |
| abmex-ui-v2-text--as-paragraph | ABMEX/UI-v2 | abmex-ui-v2-text | 3 | 55 | covered |
| abmex-ui-v2-textarea--default | ABMEX/UI-v2 | abmex-ui-v2-textarea | 8 | 29 | covered |
| abmex-ui-v2-textarea--unstyled | ABMEX/UI-v2 | abmex-ui-v2-textarea | 8 | 29 | covered |
| abmex-ui-v2-textfield--default | ABMEX/UI-v2 | abmex-ui-v2-textfield | 14 | 70 | covered |
| abmex-ui-v2-textfield--invalid | ABMEX/UI-v2 | abmex-ui-v2-textfield | 15 | 70 | covered |
| abmex-ui-v2-textfield--disabled | ABMEX/UI-v2 | abmex-ui-v2-textfield | 14 | 70 | covered |
| abmex-ui-v2-textfield--unstyled | ABMEX/UI-v2 | abmex-ui-v2-textfield | 14 | 70 | covered |
| abmex-ui-v2-textfield--multiline-validated | ABMEX/UI-v2 | abmex-ui-v2-textfield | 15 | 61 | covered |
| abmex-ui-v2-themeeditor--default | ABMEX/UI-v2 | abmex-ui-v2-themeeditor | 31 | 73 | covered |
| abmex-ui-v2-themetoggle--default | ABMEX/UI-v2 | abmex-ui-v2-themetoggle | 7 | 70 | covered |
| abmex-ui-v2-timefield--default | ABMEX/UI-v2 | abmex-ui-v2-timefield | 4 | 67 | covered |
| abmex-ui-v2-togglebutton--default | ABMEX/UI-v2 | abmex-ui-v2-togglebutton | 3 | 78 | covered |
| abmex-ui-v2-togglebutton--unstyled | ABMEX/UI-v2 | abmex-ui-v2-togglebutton | 3 | 70 | covered |
| abmex-ui-v2-togglebuttongroup--default | ABMEX/UI-v2 | abmex-ui-v2-togglebuttongroup | 11 | 49 | covered |
| abmex-ui-v2-togglebuttongroup--unstyled | ABMEX/UI-v2 | abmex-ui-v2-togglebuttongroup | 11 | 49 | covered |
| abmex-ui-v2-tokenfield--default | ABMEX/UI-v2 | abmex-ui-v2-tokenfield | 10 | 74 | covered |
| abmex-ui-v2-toolbar--default | ABMEX/UI-v2 | abmex-ui-v2-toolbar | 12 | 80 | covered |
| abmex-ui-v2-toolbar--unstyled | ABMEX/UI-v2 | abmex-ui-v2-toolbar | 12 | 72 | covered |
| abmex-ui-v2-tooltip--default | ABMEX/UI-v2 | abmex-ui-v2-tooltip | 8 | 55 | covered |
| abmex-ui-v2-tooltip--bottom | ABMEX/UI-v2 | abmex-ui-v2-tooltip | 8 | 58 | covered |
| abmex-ui-v2-tree--default | ABMEX/UI-v2 | abmex-ui-v2-tree | 18 | 44 | covered |
| abmex-ui-v2-wizard--default | ABMEX/UI-v2 | abmex-ui-v2-wizard | 21 | 66 | covered |
| abmex-ui-v2-experimental-toast--default | ABMEX/UI-v2 | abmex-ui-v2-experimental-toast | 39 | 80 | covered |
| abmex-ui-v2-experimental-toast--visible | ABMEX/UI-v2 | abmex-ui-v2-experimental-toast | 33 | 80 | covered |
| abmex-ai-chat-chatbubble--default | ABMEX/AI | abmex-ai-chat-chatbubble | 3 | 74 | covered |
| abmex-ai-chat-chatbubble--user | ABMEX/AI | abmex-ai-chat-chatbubble | 1 | 79 | covered |
| abmex-ai-chat-chatbubble--streaming | ABMEX/AI | abmex-ai-chat-chatbubble | 7 | 59 | covered |
| abmex-ai-chat-chatbubble--streaming-empty | ABMEX/AI | abmex-ai-chat-chatbubble | 1 | 41 | covered |
| abmex-ai-chat-chatbubble--empty-settled | ABMEX/AI | abmex-ai-chat-chatbubble | 1 | 31 | covered |
| abmex-ai-chat-chatbubble--with-error | ABMEX/AI | abmex-ai-chat-chatbubble | 6 | 63 | covered |
| abmex-ai-chat-chatbubble--with-footer | ABMEX/AI | abmex-ai-chat-chatbubble | 6 | 74 | covered |
| abmex-ai-chat-chatbubble--markdown | ABMEX/AI | abmex-ai-chat-chatbubble | 13 | 47 | covered |
| abmex-ai-chat-chatbubble--long-unbroken-text | ABMEX/AI | abmex-ai-chat-chatbubble | 4 | 274 | covered |
| abmex-ai-chat-chatbubble--conversation | ABMEX/AI | abmex-ai-chat-chatbubble | 23 | 65 | covered (was unformatted; Prettier fixes it) |
| abmex-ai-chat-chatcolumnlayoutcontainer--default | ABMEX/AI | abmex-ai-chat-chatcolumnlayoutcontainer | 15 | 45 | covered |
| abmex-ai-chat-chatcolumnlayoutcontainer--row | ABMEX/AI | abmex-ai-chat-chatcolumnlayoutcontainer | 15 | 45 | covered |
| abmex-ai-chat-chatemptystate--default | ABMEX/AI | abmex-ai-chat-chatemptystate | 1 | 18 | covered |
| abmex-ai-chat-chatemptystate--custom-text | ABMEX/AI | abmex-ai-chat-chatemptystate | 1 | 70 | covered |
| abmex-ai-chat-chatemptystate--custom-content | ABMEX/AI | abmex-ai-chat-chatemptystate | 13 | 61 | covered |
| abmex-ai-chat-chatmainlayoutcontainer--default | ABMEX/AI | abmex-ai-chat-chatmainlayoutcontainer | 15 | 43 | covered |
| abmex-ai-chat-chatmainlayoutcontainer--row | ABMEX/AI | abmex-ai-chat-chatmainlayoutcontainer | 15 | 43 | covered |
| abmex-ai-chat-messagelist--default | ABMEX/AI | abmex-ai-chat-messagelist | 17 | 61 | covered |
| abmex-ai-chat-messagelist--streaming | ABMEX/AI | abmex-ai-chat-messagelist | 13 | 72 | covered |
| abmex-ai-chat-messagelist--with-notices | ABMEX/AI | abmex-ai-chat-messagelist | 18 | 72 | covered |
| abmex-ai-chat-messagelist--long-history | ABMEX/AI | abmex-ai-chat-messagelist | 7 | 53 | covered |
| abmex-ai-chat-messagelist--growing | ABMEX/AI | abmex-ai-chat-messagelist | 30 | 67 | covered |
| abmex-ai-chat-messagelist--empty | ABMEX/AI | abmex-ai-chat-messagelist | 1 | 60 | covered |
| abmex-ai-chat-messageviewtoggle--default | ABMEX/AI | abmex-ai-chat-messageviewtoggle | 1 | 53 | covered |
| abmex-ai-chat-messageviewtoggle--json | ABMEX/AI | abmex-ai-chat-messageviewtoggle | 1 | 53 | covered |
| abmex-ai-chat-messageviewtoggle--interactive | ABMEX/AI | abmex-ai-chat-messageviewtoggle | 1 | 53 | covered |
| abmex-ai-chat-modelbadgerow--default | ABMEX/AI | abmex-ai-chat-modelbadgerow | 1 | 33 | covered |
| abmex-ai-chat-modelbadgerow--long-label | ABMEX/AI | abmex-ai-chat-modelbadgerow | 1 | 66 | covered |
| abmex-ai-chat-modelbadgerow--model-switch | ABMEX/AI | abmex-ai-chat-modelbadgerow | 8 | 39 | covered |
| abmex-ai-chat-streamingcursor--default | ABMEX/AI | abmex-ai-chat-streamingcursor | 1 | 19 | covered |
| abmex-ai-chat-streamingcursor--after-text | ABMEX/AI | abmex-ai-chat-streamingcursor | 8 | 50 | covered (was unformatted; Prettier fixes it) |
| abmex-ai-chat-toolresult--default | ABMEX/AI | abmex-ai-chat-toolresult | 4 | 74 | covered |
| abmex-ai-chat-toolresult--open | ABMEX/AI | abmex-ai-chat-toolresult | 4 | 74 | covered |
| abmex-ai-chat-toolresult--long-output | ABMEX/AI | abmex-ai-chat-toolresult | 14 | 79 | covered |
| abmex-ai-chat-toolresult--rich-summary | ABMEX/AI | abmex-ai-chat-toolresult | 10 | 47 | covered |
| abmex-ai-chat-transportlogpanel--default | ABMEX/AI | abmex-ai-chat-transportlogpanel | 57 | 50 | covered |
| abmex-ai-chat-transportlogpanel--empty | ABMEX/AI | abmex-ai-chat-transportlogpanel | 1 | 53 | covered |
| abmex-ai-chat-transportlogpanel--read-only | ABMEX/AI | abmex-ai-chat-transportlogpanel | 56 | 50 | covered |
| abmex-ai-chat-transportlogpanel--minimal-entries | ABMEX/AI | abmex-ai-chat-transportlogpanel | 15 | 24 | covered |
| abmex-ai-chat-transportlogpanel--many-entries | ABMEX/AI | abmex-ai-chat-transportlogpanel | 4 | 103 | covered |
| abmex-ai-chat-transportlogpanel--clear-flow | ABMEX/AI | abmex-ai-chat-transportlogpanel | 57 | 50 | covered |
| abmex-ai-composer-attachmentstrip--default | ABMEX/AI | abmex-ai-composer-attachmentstrip | 30 | 347 | covered |
| abmex-ai-composer-attachmentstrip--ready | ABMEX/AI | abmex-ai-composer-attachmentstrip | 19 | 347 | covered |
| abmex-ai-composer-attachmentstrip--pending | ABMEX/AI | abmex-ai-composer-attachmentstrip | 10 | 25 | covered |
| abmex-ai-composer-attachmentstrip--with-error | ABMEX/AI | abmex-ai-composer-attachmentstrip | 11 | 63 | covered |
| abmex-ai-composer-attachmentstrip--read-only | ABMEX/AI | abmex-ai-composer-attachmentstrip | 38 | 349 | covered |
| abmex-ai-composer-attachmentstrip--many | ABMEX/AI | abmex-ai-composer-attachmentstrip | 68 | 312 | covered |
| abmex-ai-composer-attachmentstrip--empty | ABMEX/AI | abmex-ai-composer-attachmentstrip | 1 | 53 | covered |
| abmex-ai-composer-inputbarkeyboardhandler--default | ABMEX/AI | abmex-ai-composer-inputbarkeyboardhandler | 16 | 38 | covered |
| abmex-ai-composer-inputbarkeyboardhandler--shift-enter-to-send | ABMEX/AI | abmex-ai-composer-inputbarkeyboardhandler | 16 | 38 | covered |
| abmex-ai-composer-inputbarkeyboardhandler--streaming | ABMEX/AI | abmex-ai-composer-inputbarkeyboardhandler | 16 | 38 | covered |
| abmex-ai-composer-inputbarkeyboardhandler--disabled | ABMEX/AI | abmex-ai-composer-inputbarkeyboardhandler | 16 | 38 | covered |
| abmex-ai-composer-promptcomposer--default | ABMEX/AI | abmex-ai-composer-promptcomposer | 14 | 38 | covered |
| abmex-ai-composer-promptcomposer--with-text | ABMEX/AI | abmex-ai-composer-promptcomposer | 14 | 62 | covered |
| abmex-ai-composer-promptcomposer--streaming | ABMEX/AI | abmex-ai-composer-promptcomposer | 14 | 38 | covered |
| abmex-ai-composer-promptcomposer--disabled | ABMEX/AI | abmex-ai-composer-promptcomposer | 14 | 38 | covered |
| abmex-ai-composer-promptcomposer--shift-enter-to-send | ABMEX/AI | abmex-ai-composer-promptcomposer | 14 | 38 | covered |
| abmex-ai-composer-promptcomposer--custom-placeholder | ABMEX/AI | abmex-ai-composer-promptcomposer | 15 | 45 | covered |
| abmex-ai-composer-promptcomposer--with-attachments | ABMEX/AI | abmex-ai-composer-promptcomposer | 28 | 312 | covered |
| abmex-ai-composer-promptcomposer--long-content | ABMEX/AI | abmex-ai-composer-promptcomposer | 25 | 88 | covered |
| abmex-ai-composer-promptcomposer--with-toolbar | ABMEX/AI | abmex-ai-composer-promptcomposer | 34 | 38 | covered (was unformatted; Prettier fixes it) |
| abmex-ai-composer-sendbutton--default | ABMEX/AI | abmex-ai-composer-sendbutton | 1 | 49 | covered |
| abmex-ai-composer-sendbutton--disabled | ABMEX/AI | abmex-ai-composer-sendbutton | 1 | 41 | covered |
| abmex-ai-composer-stopbutton--default | ABMEX/AI | abmex-ai-composer-stopbutton | 1 | 49 | covered |
| abmex-ai-composer-stopbutton--disabled | ABMEX/AI | abmex-ai-composer-stopbutton | 1 | 41 | covered |
| abmex-ai-conversations-conversationemptystate--default | ABMEX/AI | abmex-ai-conversations-conversationemptystate | 9 | 45 | covered |
| abmex-ai-conversations-conversationemptystate--filtered | ABMEX/AI | abmex-ai-conversations-conversationemptystate | 9 | 40 | covered |
| abmex-ai-conversations-conversationlistitem--default | ABMEX/AI | abmex-ai-conversations-conversationlistitem | 13 | 44 | covered |
| abmex-ai-conversations-conversationlistitem--active | ABMEX/AI | abmex-ai-conversations-conversationlistitem | 13 | 44 | covered |
| abmex-ai-conversations-conversationlistitem--long-title | ABMEX/AI | abmex-ai-conversations-conversationlistitem | 14 | 107 | covered |
| abmex-ai-conversations-conversationlistitem--without-rename | ABMEX/AI | abmex-ai-conversations-conversationlistitem | 12 | 44 | covered |
| abmex-ai-conversations-conversationlistitem--in-a-list | ABMEX/AI | abmex-ai-conversations-conversationlistitem | 35 | 44 | covered |
| abmex-ai-conversations-conversationsdrawer--default | ABMEX/AI | abmex-ai-conversations-conversationsdrawer | 39 | 44 | covered |
| abmex-ai-conversations-conversationsdrawer--closed | ABMEX/AI | abmex-ai-conversations-conversationsdrawer | 39 | 44 | covered |
| abmex-ai-conversations-conversationsdrawer--empty | ABMEX/AI | abmex-ai-conversations-conversationsdrawer | 13 | 27 | covered |
| abmex-ai-conversations-conversationsdrawer--no-matches | ABMEX/AI | abmex-ai-conversations-conversationsdrawer | 39 | 44 | covered |
| abmex-ai-conversations-conversationsdrawer--many-conversations | ABMEX/AI | abmex-ai-conversations-conversationsdrawer | 4 | 65 | covered |
| abmex-ai-conversations-conversationsdrawer--close-on-select | ABMEX/AI | abmex-ai-conversations-conversationsdrawer | 39 | 44 | covered |
| abmex-ai-conversations-conversationsearchfield--default | ABMEX/AI | abmex-ai-conversations-conversationsearchfield | 1 | 40 | covered |
| abmex-ai-conversations-conversationsearchfield--with-query | ABMEX/AI | abmex-ai-conversations-conversationsearchfield | 1 | 53 | covered |
| abmex-ai-conversations-conversationsearchfield--custom-placeholder | ABMEX/AI | abmex-ai-conversations-conversationsearchfield | 6 | 32 | covered |
| abmex-ai-settings-mcpserverlist--default | ABMEX/AI | abmex-ai-settings-mcpserverlist | 36 | 44 | covered |
| abmex-ai-settings-mcpserverlist--empty | ABMEX/AI | abmex-ai-settings-mcpserverlist | 8 | 73 | covered |
| abmex-ai-settings-mcpserverlist--custom-empty-message | ABMEX/AI | abmex-ai-settings-mcpserverlist | 11 | 61 | covered |
| abmex-ai-settings-mcpserverlist--all-statuses | ABMEX/AI | abmex-ai-settings-mcpserverlist | 40 | 44 | covered |
| abmex-ai-settings-mcpserverlist--many-servers | ABMEX/AI | abmex-ai-settings-mcpserverlist | 96 | 48 | covered |
| abmex-ai-settings-mcpserverrow--default | ABMEX/AI | abmex-ai-settings-mcpserverrow | 17 | 25 | covered |
| abmex-ai-settings-mcpserverrow--one-tool | ABMEX/AI | abmex-ai-settings-mcpserverrow | 17 | 25 | covered |
| abmex-ai-settings-mcpserverrow--idle | ABMEX/AI | abmex-ai-settings-mcpserverrow | 16 | 25 | covered |
| abmex-ai-settings-mcpserverrow--connecting | ABMEX/AI | abmex-ai-settings-mcpserverrow | 16 | 29 | covered |
| abmex-ai-settings-mcpserverrow--reloading | ABMEX/AI | abmex-ai-settings-mcpserverrow | 17 | 28 | covered |
| abmex-ai-settings-mcpserverrow--error-state | ABMEX/AI | abmex-ai-settings-mcpserverrow | 18 | 79 | covered |
| abmex-ai-settings-mcpserverrow--long-name | ABMEX/AI | abmex-ai-settings-mcpserverrow | 17 | 67 | covered |
| abmex-ai-settings-providersettingspanel--default | ABMEX/AI | abmex-ai-settings-providersettingspanel | 47 | 39 | covered |
| abmex-ai-settings-providersettingspanel--unconfigured | ABMEX/AI | abmex-ai-settings-providersettingspanel | 25 | 36 | covered |
| abmex-ai-settings-providersettingspanel--disabled | ABMEX/AI | abmex-ai-settings-providersettingspanel | 47 | 39 | covered |
| abmex-ai-settings-providersettingspanel--probing | ABMEX/AI | abmex-ai-settings-providersettingspanel | 47 | 39 | covered |
| abmex-ai-settings-providersettingspanel--test-succeeded | ABMEX/AI | abmex-ai-settings-providersettingspanel | 47 | 39 | covered |
| abmex-ai-settings-providersettingspanel--test-warning | ABMEX/AI | abmex-ai-settings-providersettingspanel | 48 | 60 | covered |
| abmex-ai-settings-providersettingspanel--test-failed | ABMEX/AI | abmex-ai-settings-providersettingspanel | 26 | 62 | covered |
| abmex-ai-settings-providersettingspanel--local-host | ABMEX/AI | abmex-ai-settings-providersettingspanel | 30 | 50 | covered |
| abmex-ai-settings-providersettingspanel--with-callout | ABMEX/AI | abmex-ai-settings-providersettingspanel | 38 | 79 | covered |
| abmex-ai-settings-toolspanel--default | ABMEX/AI | abmex-ai-settings-toolspanel | 10 | 30 | covered |
| abmex-ai-settings-toolspanel--configured | ABMEX/AI | abmex-ai-settings-toolspanel | 10 | 41 | covered |
| abmex-ai-settings-toolspanel--keys-revealed | ABMEX/AI | abmex-ai-settings-toolspanel | 14 | 41 | covered |
| abmex-ai-settings-toolspanel--custom-shell-description | ABMEX/AI | abmex-ai-settings-toolspanel | 11 | 101 | covered |
| abmex-ai-settings-toolspanel--sections-mode | ABMEX/AI | abmex-ai-settings-toolspanel | 1 | 50 | covered |
| abmex-ai-status-connectionindicator--default | ABMEX/AI | abmex-ai-status-connectionindicator | 11 | 33 | covered |
| abmex-ai-status-connectionindicator--connecting | ABMEX/AI | abmex-ai-status-connectionindicator | 11 | 33 | covered |
| abmex-ai-status-connectionindicator--disconnected | ABMEX/AI | abmex-ai-status-connectionindicator | 11 | 33 | covered |
| abmex-ai-status-connectionindicator--several-providers | ABMEX/AI | abmex-ai-status-connectionindicator | 11 | 35 | covered |
| abmex-ai-status-contextwindowtracker--default | ABMEX/AI | abmex-ai-status-contextwindowtracker | 12 | 25 | covered |
| abmex-ai-status-contextwindowtracker--empty | ABMEX/AI | abmex-ai-status-contextwindowtracker | 12 | 25 | covered |
| abmex-ai-status-contextwindowtracker--warning | ABMEX/AI | abmex-ai-status-contextwindowtracker | 12 | 25 | covered |
| abmex-ai-status-contextwindowtracker--danger | ABMEX/AI | abmex-ai-status-contextwindowtracker | 12 | 40 | covered |
| abmex-ai-status-contextwindowtracker--full | ABMEX/AI | abmex-ai-status-contextwindowtracker | 12 | 24 | covered |
| abmex-ai-status-contextwindowtracker--estimated | ABMEX/AI | abmex-ai-status-contextwindowtracker | 12 | 25 | covered |
| abmex-ai-status-contextwindowtracker--unavailable | ABMEX/AI | abmex-ai-status-contextwindowtracker | 12 | 25 | covered |
| abmex-ai-status-contextwindowtracker--no-meter | ABMEX/AI | abmex-ai-status-contextwindowtracker | 1 | 57 | covered |
| abmex-ai-status-contextwindowtracker--unknown-window | ABMEX/AI | abmex-ai-status-contextwindowtracker | 12 | 25 | covered |
| abmex-ai-status-modelpicker--default | ABMEX/AI | abmex-ai-status-modelpicker | 50 | 41 | covered |
| abmex-ai-status-modelpicker--no-selection | ABMEX/AI | abmex-ai-status-modelpicker | 44 | 41 | covered |
| abmex-ai-status-modelpicker--disabled | ABMEX/AI | abmex-ai-status-modelpicker | 50 | 41 | covered |
| abmex-ai-status-modelpicker--no-usable-models | ABMEX/AI | abmex-ai-status-modelpicker | 52 | 41 | covered |
| abmex-ai-status-modelpicker--no-models | ABMEX/AI | abmex-ai-status-modelpicker | 6 | 26 | covered |
| abmex-ai-status-modelpicker--no-connection | ABMEX/AI | abmex-ai-status-modelpicker | 1 | 78 | covered |
| abmex-ai-status-modelpicker--long-model-name | ABMEX/AI | abmex-ai-status-modelpicker | 57 | 68 | covered |
| abmex-ai-status-modelpicker--with-accessory | ABMEX/AI | abmex-ai-status-modelpicker | 51 | 41 | covered |
| abmex-ai-status-streamingrate--default | ABMEX/AI | abmex-ai-status-streamingrate | 1 | 57 | covered |
| abmex-ai-status-streamingrate--live | ABMEX/AI | abmex-ai-status-streamingrate | 1 | 49 | covered |
| abmex-ai-status-streamingrate--words | ABMEX/AI | abmex-ai-status-streamingrate | 1 | 57 | covered |
| abmex-ai-status-streamingrate--zero | ABMEX/AI | abmex-ai-status-streamingrate | 1 | 53 | covered |
| abmex-ai-status-tokencounter--default | ABMEX/AI | abmex-ai-status-tokencounter | 17 | 29 | covered |
| abmex-ai-status-tokencounter--with-cache | ABMEX/AI | abmex-ai-status-tokencounter | 20 | 32 | covered |
| abmex-ai-status-tokencounter--with-reasoning | ABMEX/AI | abmex-ai-status-tokencounter | 18 | 32 | covered |
| abmex-ai-status-tokencounter--with-cost | ABMEX/AI | abmex-ai-status-tokencounter | 22 | 29 | covered |
| abmex-ai-status-tokencounter--tiny-cost | ABMEX/AI | abmex-ai-status-tokencounter | 22 | 29 | covered |
| abmex-ai-status-tokencounter--estimated | ABMEX/AI | abmex-ai-status-tokencounter | 17 | 29 | covered |
| abmex-ai-status-tokencounter--partially-reported | ABMEX/AI | abmex-ai-status-tokencounter | 9 | 29 | covered |
| abmex-ai-status-tokencounter--everything | ABMEX/AI | abmex-ai-status-tokencounter | 27 | 32 | covered |
| abmex-ai-status-tokencounter--unavailable | ABMEX/AI | abmex-ai-status-tokencounter | 17 | 29 | covered |
| abmex-ai-status-tokencounter--no-usage | ABMEX/AI | abmex-ai-status-tokencounter | 1 | 68 | covered |
| abmex-ai-hooks-merlynuiprovider--default | ABMEX/AI | abmex-ai-hooks-merlynuiprovider | 10 | 37 | covered |
| abmex-ai-hooks-merlynuiprovider--empty-value | ABMEX/AI | abmex-ai-hooks-merlynuiprovider | 3 | 29 | covered |
| abmex-ai-hooks-merlynuiprovider--no-provider | ABMEX/AI | abmex-ai-hooks-merlynuiprovider | 1 | 47 | covered |
| abmex-ai-hooks-usechatpanecontroller--default | ABMEX/AI | abmex-ai-hooks-usechatpanecontroller | 1 | 28 | covered |
| abmex-ai-hooks-usechatpanecontroller--unscoped | ABMEX/AI | abmex-ai-hooks-usechatpanecontroller | 1 | 15 | covered |
| abmex-ai-hooks-usechatpanecontroller--no-adapter | ABMEX/AI | abmex-ai-hooks-usechatpanecontroller | 1 | 41 | covered |
| abmex-ai-hooks-useinputbarcontroller--default | ABMEX/AI | abmex-ai-hooks-useinputbarcontroller | 1 | 69 | covered |
| abmex-ai-hooks-useinputbarcontroller--shift-enter-sends | ABMEX/AI | abmex-ai-hooks-useinputbarcontroller | 1 | 61 | covered |
| abmex-ai-hooks-useinputbarcontroller--history-paused | ABMEX/AI | abmex-ai-hooks-useinputbarcontroller | 1 | 77 | covered |
| abmex-ai-hooks-usestreamingrate--default | ABMEX/AI | abmex-ai-hooks-usestreamingrate | 1 | 11 | covered |
| abmex-ai-hooks-usestreamingrate--settles-on-reported-usage | ABMEX/AI | abmex-ai-hooks-usestreamingrate | 6 | 37 | covered |
| checks-collapsed-code-block--default | Checks (negative fixtures) | - | 1 | 40 | covered |
| checks-negative-fixtures--code-panel-disabled | Checks (negative fixtures) | checks-negative-fixtures | 0 | 0 | negative fixture: must fail, fails |
| checks-negative-fixtures--long-snippet-without-reason | Checks (negative fixtures) | checks-negative-fixtures | 130 | 27 | negative fixture: must fail, fails |
| checks-negative-fixtures--unformatted-snippet | Checks (negative fixtures) | checks-negative-fixtures | 1 | 184 | negative fixture: must fail, fails |
| checks-storybook-highlighter--default | Checks (negative fixtures) | - | 1 | 46 | covered (added after the 17:44 run; passed in the live subset run) |
