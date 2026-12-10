# Verification: hooks-rac (React Aria Components hooks and the generic v1 hooks)

Checked 2026-12-10 against the installed packages: `react-aria-components` 1.23.0, `react-aria` 3.54.0, `react-stately` 3.52.0, `@abmex/ui-v2` 0.17.0 (branch `feat/ui-v2-hooks-rac`), Storybook 11.0.3. React Aria docs read through the official React Aria MCP server (`@react-aria/mcp` 1.2.1, `get_react_aria_page_info`); Storybook ids read through the Storybook MCP server (`docs-list`, `docs-show`) on the branch's dev server.

**Scope, derived, not listed by hand.** (1) Every `use*` export of `react-aria-components` (`Object.keys(require('react-aria-components'))`, declared in `dist/types/exports/index.d.ts`): 12 hooks. (2) Every generic `@abmex/ui` v1 hook: `packages/ui/src/hooks/use*.ts` and `packages/ui/src/primitives/foundation/use*.ts`: 7 hooks, of which 3 are AI-domain and out of this scope. Kept true by `packages/ui-v2/src/contract/hooks-rac-coverage.test.ts` (in `pnpm test`), which derives the same lists at test time and fails on any hook without a root export, a `src/hooks/<name>/` folder, a story titled `ABMEX/UI-v2/Hooks/<name>` and a row here; a negative case proves it fails.

**Counts.** Items scanned: 19 (12 RAC, 7 v1). Covered: 16. Declined: 3 (AI domain). Missing: 0.

Storybook ids follow `abmex-ui-v2-hooks-<lowercase name>--docs` (docs page with controls) and `--default` (the story). All re-exports are React Aria's own function: the coverage test asserts identity with the package export.

## React Aria Components hooks

| Item | Primary-source evidence | ABMEX implementation | Storybook evidence | Status |
|---|---|---|---|---|
| `useAsyncList` | RAC `index.d.ts:89` from `react-stately/useAsyncList`; subpath `exports/useAsyncList.d.ts`. Docs page `useAsyncList` (sections Introduction, API, Options, Interface, Example, Sorting, Filtering) | `packages/ui-v2/src/hooks/useAsyncList/index.ts:2` | `abmex-ui-v2-hooks-useasynclist--docs`, `--default` | covered |
| `useContextProps` | RAC `index.d.ts:16` from `src/utils`; subpath `exports/slots.d.ts:2`. Docs page `Customization`, section Contexts | `packages/ui-v2/src/hooks/useContextProps/index.ts:2` (with `ContextValue`, `SlotProps` types) | `abmex-ui-v2-hooks-usecontextprops--docs`, `--default` | covered |
| `useDrag` | RAC `index.d.ts:72` from `react-aria/useDrag`; subpath `exports/useDrag.d.ts`. Docs page `useDrag` (Introduction, Example, Drag data, Drag previews, Drop operations, Drag button, Disabling dragging, API) | `packages/ui-v2/src/hooks/useDrag/index.ts:2` | `abmex-ui-v2-hooks-usedrag--docs`, `--default` | covered (also a react-aria hook; owned here) |
| `useDragAndDrop` | RAC `index.d.ts:74` from `src/useDragAndDrop`; subpath `exports/useDragAndDrop.d.ts:2`. Docs page `Drag and Drop` (Drag source, Drag handle, Drop items, Drop positions, Drop operations, API) | `packages/ui-v2/src/hooks/useDragAndDrop/index.ts:2` | `abmex-ui-v2-hooks-usedraganddrop--docs`, `--default` | covered |
| `useDrop` | RAC `index.d.ts:73` from `react-aria/useDrop`; subpath `exports/useDrop.d.ts`. Docs page `useDrop` (Introduction, Example, Drop data, Drop operations, Events, Disabling dropping, API) | `packages/ui-v2/src/hooks/useDrop/index.ts:2` | `abmex-ui-v2-hooks-usedrop--docs`, `--default` | covered (also a react-aria hook; owned here) |
| `useFilter` | RAC `index.d.ts:79` from `react-aria/useFilter`; subpath `exports/Autocomplete.d.ts:3`. Docs page `useFilter` (Introduction, Example, API) | `packages/ui-v2/src/hooks/useFilter/index.ts:3`; `components/Autocomplete/index.ts` re-exports it from there (principle 9) | `abmex-ui-v2-hooks-usefilter--docs`, `--default` | covered (also a react-aria hook; owned here) |
| `useListData` | RAC `index.d.ts:87` from `react-stately/useListData`; subpath `exports/useListData.d.ts`. Docs page `useListData` (Introduction, API, Options, Interface, Example) | `packages/ui-v2/src/hooks/useListData/index.ts:2` | `abmex-ui-v2-hooks-uselistdata--docs`, `--default` | covered |
| `useLocale` | RAC `index.d.ts:78` from `react-aria/I18nProvider`; subpath `exports/I18nProvider.d.ts:1`. Docs page `useLocale` (Introduction, Example, API) | `packages/ui-v2/src/hooks/useLocale/index.ts:3`; `components/I18nProvider/index.ts` re-exports it from there (principle 9) | `abmex-ui-v2-hooks-uselocale--docs`, `--default` | covered (also a react-aria hook; owned here) |
| `useRenderProps` | RAC `index.d.ts:16` from `src/utils`; subpath `exports/useRenderProps.d.ts`. Docs page `Hooks`, section Combining hooks with React Aria Components; `Customization`, section Extending render props | `packages/ui-v2/src/hooks/useRenderProps/index.ts:2` (with `RenderProps`, `StyleRenderProps` types) | `abmex-ui-v2-hooks-userenderprops--docs`, `--default` | covered |
| `useSlottedContext` | RAC `index.d.ts:16` from `src/utils`; subpath `exports/slots.d.ts:2`. Docs page `Customization`, section Contexts | `packages/ui-v2/src/hooks/useSlottedContext/index.ts:2` | `abmex-ui-v2-hooks-useslottedcontext--docs`, `--default` | covered |
| `useTableOptions` | RAC `index.d.ts:55` from `src/Table`; subpath `exports/Table.d.ts:2`. Docs page `Table` (Selection and actions; its Tailwind example's reusable header and row call `useTableOptions`) | `packages/ui-v2/src/hooks/useTableOptions/index.ts:2` | `abmex-ui-v2-hooks-usetableoptions--docs`, `--default` | covered |
| `useTreeData` | RAC `index.d.ts:88` from `react-stately/useTreeData`; subpath `exports/useTreeData.d.ts`. Docs page `useTreeData` (Introduction, API, Options, Interface, Example) | `packages/ui-v2/src/hooks/useTreeData/index.ts:2` | `abmex-ui-v2-hooks-usetreedata--docs`, `--default` | covered |

## Generic `@abmex/ui` v1 hooks

Each was checked against React Aria first (principle 6). Tests ported: v1 had no tests for these four hooks; `src/hooks/<name>/<name>.test.tsx` now covers each.

| Item | Primary-source evidence | ABMEX implementation | Storybook evidence | Status |
|---|---|---|---|---|
| `useButtonBehavior` | `packages/ui/src/primitives/foundation/useButtonBehavior.ts`. React Aria docs pages `Button` (useButton) and `Link` (useLink) do the same job | `packages/ui-v2/src/hooks/useButtonBehavior/useButtonBehavior.ts:26`: thin wrapper over React Aria `useButton` / `useLink` keeping v1's input names (principle 6: React Aria's hooks are the one implementation; new code calls `useButton`) | `abmex-ui-v2-hooks-usebuttonbehavior--docs`, `--default` | covered (thin wrapper) |
| `useOverflowEdges` | `packages/ui/src/hooks/useOverflowEdges.ts`. No React Aria hook measures scroll overflow (React Aria MCP page list scanned) | `packages/ui-v2/src/hooks/useOverflowEdges/useOverflowEdges.ts:20`, same signature; now reads right-to-left `scrollLeft` | `abmex-ui-v2-hooks-useoverflowedges--docs`, `--default` | covered |
| `useReadlineKeys` | `packages/ui/src/hooks/useReadlineKeys.ts`. No React Aria equivalent | `packages/ui-v2/src/hooks/useReadlineKeys/useReadlineKeys.ts:38`, same signature and key map; one fix: a backward kill is prepended to the kill buffer, as in readline | `abmex-ui-v2-hooks-usereadlinekeys--docs`, `--default` | covered |
| `useTabIndent` | `packages/ui/src/hooks/useTabIndent.ts`. No React Aria equivalent | `packages/ui-v2/src/hooks/useTabIndent/useTabIndent.ts:12`, same signature | `abmex-ui-v2-hooks-usetabindent--docs`, `--default` | covered |
| `useChatPaneController` | `packages/ui/src/hooks/useChatPaneController.ts` | none | none | declined: AI domain, belongs in `@abmex/ai` (STYLEGUIDE section 1, CF-20); out of this scope by the owner brief |
| `useInputBarController` | `packages/ui/src/hooks/useInputBarController.ts` | none | none | declined: AI domain, belongs in `@abmex/ai` (STYLEGUIDE section 1, CF-20); out of this scope by the owner brief |
| `useStreamingRate` | `packages/ui/src/hooks/useStreamingRate.ts` | none | none | declined: AI domain, belongs in `@abmex/ai` (STYLEGUIDE section 1, CF-20); out of this scope by the owner brief |
