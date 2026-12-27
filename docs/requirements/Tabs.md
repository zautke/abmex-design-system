# Tabs

**State 2: extend.** Package `@abmex/ui-v2` (`@abmex/ui-v2/Tabs`). Source of truth named by the owner (2026-12-26): the tab bar of mdeditor/docdex. Gaps: 12.

## Purpose

Switches between panels of one surface, as a folder-style tab bar.

## Consumer use

The merlyn-otel diagnostics page: **Switches** (default), **Error Handling**, **Logs**.

## Required props and behaviour

- Controlled selection (`selectedKey`, `onSelectionChange`), so the page can keep the active tab in the URL hash. The component does not touch the URL.
- A panel can stay mounted while inactive. The Switches panel holds plain DOM that must not be re-created. An inactive mounted panel is hidden, not only inert.
- The mdeditor tab bar look and behaviour: see the parity table. The owner's rule is that it is imported where it is missing.
- Overflowing tabs scroll inside the bar; the page never widens.

## Responsiveness (container width)

| Width | Requirement |
|---|---|
| 320 px | Three tabs with labels fit or scroll inside the bar; scroll arrows and a fade mark the clipped side; the selected tab is scrolled into view |
| 480 px | As 320 |
| 768, 1280 px | All tabs visible; the bar does not stretch the tabs beyond their maximum width |

## Accessibility

Tab list, tab and panel roles wired by id; arrow keys, Home and End; disabled tabs skipped; one tab stop; a close control is a sibling of the tab, never inside it; forced-colours support; reduced motion respected.

## Content font

Tab labels are content: `text-sm`, in every density.

## Audit

`packages/ui-v2/src/components/Tabs/Tabs.tsx`: React Aria tabs with `List`, `Tab`, `Panels`, `Panel` (`:79-85`). React Aria supplies selection, ids, roving focus and orientation. `shouldForceMount` exists on the panel (react-aria-components 1.23.0, `Tabs.d.ts:113`): the inactive panel stays mounted and becomes `inert`, but the library leaves hiding it to the consumer, and the recipe's `panel` part is only `text-fg` (`:34`), so it would stay visible.

mdeditor's tab bar **is** `@abmex/ui` v1 `Tabs`: `/Volumes/FLOUNDER/dev/mdeditor/apps/tabbar-harness/app/tabbar-harness.tsx:5-6` and `src/components/markdown/EditorWithProview.tsx:5,8` import `@abmex/ui/tabs` and `@abmex/ui/tabs/sortable` from the vendored `abmex-ui-0.6.4.tgz`. The source is therefore already in this repository, in the frozen package: `packages/ui/src/components/tabs/` (`Tabs.tsx`, `Switcher.tsx`, `Sortable.tsx`). It has not been carried into ui-v2.

| Behaviour | v1 (mdeditor), `packages/ui/src/components/tabs/` | ui-v2 | Gap |
|---|---|---|---|
| Selection, ids, arrows, Home, End | `Tabs.tsx:188-203`, `:645-653` | React Aria | none |
| Folder look: paper tab on a folder strip, flared feet, top indicator, dividers | `:599-641` | flat rounded chips (`Tabs.tsx:28-31`) | G1 |
| Folder frame and paper panel | `:171-175`, `:867` | none | G1 |
| Overflow: scroller, fade, arrows, wheel | `:226-243`, `:347-394` | none; the list does not scroll (`Tabs.tsx:28`) | G2 |
| Selected tab scrolled into view | `:578-582` | not found | G2 |
| Tab width limits and end ellipsis | `:374`, `:608`, `:744` | none | G3 |
| Kept panel is hidden | `:857-864` | inert only | G4 |
| `density` compact and comfortable | `:138-148`, `:603-611` | none | G5 |
| Tab parts: icon, `Chip`, `Meta`, kind colour | `:752-798` | none | G6 |
| `Close`, Delete key, unsaved dot, focus to the neighbour | `:311-318`, `:659-662`, `:800-845` | none | G7 |
| Rename in place | `:688-731` | none | G8 |
| Enter and exit motion | `:252-309`, `:553-575` | none | G9 |
| Rail with groups, filter, collapse; orientation toggle | `:406-515`, `:886-943` | vertical orientation only | G10 |
| Switcher (jump list) | `Switcher.tsx` | none | G11 |
| Drag reorder, `after` slot for a New control | `Sortable.tsx`, `Tabs.tsx:395-400` | none | G12 |

`useOverflowEdges` is already in ui-v2 (`packages/ui-v2/src/hooks/useOverflowEdges/useOverflowEdges.ts`). The `mask-fade` utility that draws the fade is not: it is in the frozen package only (`packages/ui/src/styles/mask/mask.css`) and moves with G2. The colour roles `folder`, `paper` and `folder-edge` and the `rounded-tab-flare` utility are already in `@abmex/themes`.

Do not carry over from v1: compact labels at `text-xs` (`:603`), and the chip at 0.625rem (`:760`), which is below the 11 px floor.

### Responsiveness findings

No container or viewport query and no fixed width. The list is `flex gap-1` with no overflow handling (`:28`), so tabs wider than the container spill out of it. The panels part is `flex-1` without `min-w-0` (`:33`), so wide panel content can widen the page. v1's rail is a fixed 17.5rem (`Tabs.tsx:439`), too wide for a 320 px container.

## Gaps

G1 to G12 in the table. The diagnostics page needs G1 to G5. G6 to G12 complete the mdeditor tab bar; the owner's import rule covers them, and nothing here removes them.

## Change list

1. Add `variant` to the root (`plain`, today's look and the default; `folder`) and carry it to the parts through context. No second component.
2. Give the list a scroller with `useOverflowEdges`, arrows, wheel and scroll-into-view; add `min-w-0` to panels.
3. Hide an inactive force-mounted panel in the recipe (`inert:hidden` or the `data-inert` attribute React Aria writes).
4. Add `density`; both densities use `text-sm`.
5. Second pull request: G6 to G12. A close button cannot sit inside React Aria's `role="tab"` element: prove the sibling structure first. `Sortable` keeps its own subpath because of its peer dependency; `@dnd-kit` in ui-v2 is a new dependency, hence class 2.
6. The parity list above is the test list. v1's behaviour tests in mdeditor (`apps/tabbar-harness/tests/tabbar.spec.ts`) name the edge cases.
