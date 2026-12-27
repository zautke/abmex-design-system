# Independent audit: @abmex/ui-v2 against React Aria, and its Storybook

Date: 2026-12-12. Branch `feat/ui-v2-storybook` at `71323ff`. The auditor built none of the audited code and changed no product code. No existing matrix or test was trusted; every count below was derived again from the sources named under Method. Where an existing document is cited, it is to compare its claim with the count found here.

## Verdict

ui-v2 does **not** mirror React Aria Components one-to-one. Of 311 RAC value exports, 174 are reachable from the package root (105 by name, 64 as dot parts, 5 Toast exports only from the experimental entry), 3 are rendered internally with no part, and **134 are absent** (112 contexts, 22 other values). Hooks are complete: all 134 React Aria and RAC hooks are exported and have a story. Storybook is **not** complete: 15 RAC values that ui-v2 exports have no entry anywhere. The 15 sampled components accept every RAC prop and pass render state and data attributes through.

## Versions

| Package | Version | Read from |
|---|---|---|
| `react-aria-components` | 1.23.0 | `require('react-aria-components/package.json')` in `apps/storybook` |
| `react-aria` | 3.54.0 | same |
| `@abmex/ui-v2` | 0.17.0 | `packages/ui-v2/package.json` |
| Storybook dev server | port 43188, `index.json` v5, 1554 entries | `curl http://localhost:43188/index.json` |

## Method

1. **RAC and react-aria exports**: `Object.keys(require(...))` from `apps/storybook`: 311 and 160 names.
2. **ui-v2 exports**: a throwaway vitest file importing `packages/ui-v2/src/index.ts`, dumping every export name, its type and its capitalised static members (the dot parts): 310 names, 175 dot parts. A second throwaway file compared each same-name export with RAC's by `===` and rendered the 15 components in jsdom. Both files were deleted; `git status` was clean after each.
3. **Which RAC component a part wraps**: parsed from every `partOf(...)` call and the RAC imports in `packages/ui-v2/src/components/*/*.tsx` (120 parts), the remaining 53 by name against the RAC export list and checked by eye; 2 parts have no RAC counterpart.
4. **Docs anatomy**: React Aria docs server, `list_react_aria_pages` (216 pages), then `get_react_aria_page {section_name: "API"}` for all 80 pages with a component-like name; the first `tsx` block of each API section parsed for elements and slots.
5. **Storybook**: `index.json` for ids and titles; Storybook MCP `docs-list` (401 `abmex-ui-v2-*` entries) and `docs-show` on **all 263** component entries.
6. **Props**: TypeScript compiler API over the package's own `tsconfig.json`, 262 component pairs (section 4).
7. **Live**: 11 story iframes in the isolated Chrome DevTools browser, console read after each.

## 1. Every value export of react-aria-components 1.23.0 (311)

| Class | Count |
|---|---|
| mirrored, same name, wrapped by ui-v2 | 71 |
| mirrored, same name, re-exported unchanged (`===`) | 34 |
| mirrored as a dot part of a ui-v2 root | 64 |
| mirrored only in `@abmex/ui-v2/experimental/Toast` (not in the package root) | 5 |
| not exported: rendered internally, no part | 3 |
| absent: contexts | 112 |
| absent: other values | 22 |
| **total** | **311** |

### 1a. Mirrored under the same name, wrapped (71)

`Breadcrumbs`, `Button`, `Calendar`, `Checkbox`, `CheckboxButton`, `CheckboxField`, `CheckboxGroup`, `ColorArea`, `ColorField`, `ColorSlider`, `ColorSwatch`, `ColorSwatchPicker`, `ColorThumb`, `ColorWheel`, `ComboBox`, `DateField`, `DateInput`, `DatePicker`, `DateRangePicker`, `Dialog`, `Disclosure`, `DisclosureGroup`, `DropZone`, `FieldError`, `Form`, `GridLayout`, `GridList`, `Group`, `Header`, `Heading`, `Input`, `Keyboard`, `Label`, `Link`, `ListBox`, `Menu`, `Meter`, `Modal`, `NavigationTree`, `NumberField`, `Popover`, `ProgressBar`, `ProgressList`, `RadioButton`, `RadioField`, `RadioGroup`, `RangeCalendar`, `ResizableTableContainer`, `SearchField`, `Select`, `SelectionIndicator`, `Separator`, `Sheet`, `Slider`, `Switch`, `SwitchButton`, `SwitchField`, `Table`, `Tabs`, `TagGroup`, `Text`, `TextArea`, `TextField`, `TimeField`, `ToggleButton`, `ToggleButtonGroup`, `TokenField`, `Toolbar`, `Tooltip`, `Tree`, `Wizard`

`GridLayout` is in this list for a different reason: see GAPS G4.

### 1b. Mirrored under the same name, identical object (34)

`Autocomplete`, `Collection`, `ColorPicker`, `DialogTrigger`, `FileTrigger`, `Focusable`, `I18nProvider`, `ListLayout`, `MenuTrigger`, `Pressable`, `PreviewTrigger`, `SharedElement`, `SharedElementTransition`, `SheetTrigger`, `SubmenuTrigger`, `TableLayout`, `TooltipTrigger`, `Virtualizer`, `VisuallyHidden`, `WaterfallLayout`, `isRTL`, `parseColor`, `useAsyncList`, `useContextProps`, `useDrag`, `useDragAndDrop`, `useDrop`, `useFilter`, `useListData`, `useLocale`, `useRenderProps`, `useSlottedContext`, `useTableOptions`, `useTreeData`

### 1c. Mirrored as a dot part (64)

| RAC export | ui-v2 part(s) |
|---|---|
| `Breadcrumb` | `Breadcrumbs.Item` |
| `CalendarCell` | `Calendar.Cell`, `RangeCalendar.Cell` |
| `CalendarGrid` | `Calendar.Grid`, `RangeCalendar.Grid` |
| `CalendarGridBody` | `Calendar.GridBody`, `RangeCalendar.GridBody` |
| `CalendarGridHeader` | `Calendar.GridHeader`, `RangeCalendar.GridHeader` |
| `CalendarHeaderCell` | `Calendar.HeaderCell`, `RangeCalendar.HeaderCell` |
| `CalendarHeading` | `Calendar.Heading`, `RangeCalendar.Heading` |
| `CalendarMonthPicker` | `Calendar.MonthPicker`, `RangeCalendar.MonthPicker` |
| `CalendarYearPicker` | `Calendar.YearPicker`, `RangeCalendar.YearPicker` |
| `Cell` | `Table.Cell` |
| `ColorSwatchPickerItem` | `ColorSwatchPicker.Item` |
| `ColorWheelTrack` | `ColorWheel.Track` |
| `Column` | `Table.Column` |
| `ColumnResizer` | `Table.ColumnResizer` |
| `ComboBoxValue` | `ComboBox.Value` |
| `DateSegment` | `DateInput.Segment` |
| `DisclosurePanel` | `Disclosure.Panel` |
| `DropIndicator` | `GridList.DropIndicator`, `ListBox.DropIndicator`, `Table.DropIndicator`, `Tree.DropIndicator` |
| `GridListHeader` | `GridList.Header` |
| `GridListItem` | `GridList.Item` |
| `GridListLoadMoreItem` | `GridList.LoadMoreItem` |
| `GridListSection` | `GridList.Section` |
| `ListBoxItem` | `ListBox.Item` |
| `ListBoxLoadMoreItem` | `ListBox.LoadMoreItem` |
| `ListBoxSection` | `ListBox.Section` |
| `MenuItem` | `Menu.Item` |
| `MenuLoadMoreItem` | `Menu.LoadMoreItem` |
| `MenuSection` | `Menu.Section` |
| `NavigationTreeHeader` | `NavigationTree.Header` |
| `NavigationTreeItem` | `NavigationTree.Item` |
| `NavigationTreeItemContent` | `NavigationTree.ItemContent` |
| `NavigationTreeSection` | `NavigationTree.Section` |
| `OverlayArrow` | `Popover.Arrow`, `Tooltip.Arrow` |
| `ProgressListItem` | `ProgressList.Item` |
| `ProgressListItemContent` | `ProgressList.ItemContent` |
| `Radio` | `RadioGroup.Radio` |
| `Row` | `Table.Row` |
| `SelectValue` | `Select.Value` |
| `SheetContent` | `Sheet.Content` |
| `SliderFill` | `Slider.Fill` |
| `SliderOutput` | `ColorSlider.Output`, `Slider.Output` |
| `SliderThumb` | `Slider.Thumb` |
| `SliderTrack` | `ColorSlider.Track`, `Slider.Track` |
| `Tab` | `Tabs.Tab` |
| `TabList` | `Tabs.List` |
| `TabPanel` | `Tabs.Panel` |
| `TabPanels` | `Tabs.Panels` |
| `TableBody` | `Table.Body` |
| `TableFooter` | `Table.Footer` |
| `TableHeader` | `Table.Header` |
| `TableLoadMoreItem` | `Table.LoadMoreItem` |
| `Tag` | `TagGroup.Tag` |
| `TagList` | `TagGroup.List` |
| `Token` | `TokenField.Token` |
| `TokenInput` | `TokenField.Input` |
| `TreeHeader` | `Tree.Header` |
| `TreeItem` | `Tree.Item` |
| `TreeItemContent` | `Tree.ItemContent` |
| `TreeLoadMoreItem` | `Tree.LoadMoreItem` |
| `TreeSection` | `Tree.Section` |
| `WizardPanel` | `Wizard.Panel` |
| `WizardPanels` | `Wizard.Panels` |
| `WizardStep` | `Wizard.Step` |
| `WizardStepList` | `Wizard.StepList` |

### 1d. Experimental entry only (5)

| RAC export | `@abmex/ui-v2/experimental/Toast` |
|---|---|
| `UNSTABLE_Toast` | Toast |
| `UNSTABLE_ToastContent` | Toast.Content (story ToastContent) |
| `UNSTABLE_ToastList` | ToastList (story) |
| `UNSTABLE_ToastQueue` | ToastQueue |
| `UNSTABLE_ToastRegion` | ToastRegion |

### 1e. Rendered internally, not exported, no part (3)

| RAC export | Where it went |
|---|---|
| `ModalOverlay` | rendered inside `Modal`; reachable only through `slotProps.overlay` |
| `SheetBackdrop` | rendered inside `Sheet`; only `slotProps.backdrop.className` reaches it |
| `SheetOverlay` | rendered inside `Sheet`; its props are taken on `Sheet` |

### 1f. Absent: every context (112 of 113 RAC exports ending in `Context`; the one present is the hook `useSlottedContext`)

`AutocompleteContext`, `AutocompleteStateContext`, `BreadcrumbsContext`, `ButtonContext`, `CalendarContext`, `CalendarStateContext`, `CheckboxContext`, `CheckboxFieldContext`, `CheckboxGroupContext`, `CheckboxGroupStateContext`, `CollectionRendererContext`, `ColorAreaContext`, `ColorAreaStateContext`, `ColorFieldContext`, `ColorFieldStateContext`, `ColorPickerContext`, `ColorPickerStateContext`, `ColorSliderContext`, `ColorSliderStateContext`, `ColorSwatchContext`, `ColorSwatchPickerContext`, `ColorWheelContext`, `ColorWheelStateContext`, `ColorWheelTrackContext`, `ComboBoxContext`, `ComboBoxStateContext`, `ComboBoxValueContext`, `DateFieldContext`, `DateFieldStateContext`, `DatePickerContext`, `DatePickerStateContext`, `DateRangePickerContext`, `DateRangePickerStateContext`, `DialogContext`, `DisclosureContext`, `DisclosureGroupStateContext`, `DisclosureStateContext`, `DragAndDropContext`, `DropIndicatorContext`, `DropZoneContext`, `FieldErrorContext`, `FieldInputContext`, `FormContext`, `FormValidationContext`, `GridListContext`, `GridListHeaderContext`, `GroupContext`, `HeaderContext`, `HeadingContext`, `InputContext`, `KeyboardContext`, `LabelContext`, `LinkContext`, `ListBoxContext`, `ListStateContext`, `MenuContext`, `MenuStateContext`, `MeterContext`, `ModalContext`, `NavigationTreeContext`, `NavigationTreeItemStateContext`, `NumberFieldContext`, `NumberFieldStateContext`, `OverlayTriggerStateContext`, `PopoverContext`, `ProgressBarContext`, `ProgressListContext`, `RadioContext`, `RadioFieldContext`, `RadioGroupContext`, `RadioGroupStateContext`, `RangeCalendarContext`, `RangeCalendarStateContext`, `RootMenuTriggerStateContext`, `SearchFieldContext`, `SelectContext`, `SelectStateContext`, `SelectValueContext`, `SelectableCollectionContext`, `SelectionIndicatorContext`, `SeparatorContext`, `SliderContext`, `SliderFillContext`, `SliderOutputContext`, `SliderStateContext`, `SliderTrackContext`, `SwitchContext`, `SwitchFieldContext`, `TabListStateContext`, `TableColumnResizeStateContext`, `TableContext`, `TableStateContext`, `TabsContext`, `TagGroupContext`, `TagListContext`, `TextAreaContext`, `TextContext`, `TextFieldContext`, `TimeFieldContext`, `TimeFieldStateContext`, `ToggleButtonContext`, `ToggleButtonGroupContext`, `ToggleGroupStateContext`, `TokenFieldContext`, `ToolbarContext`, `TooltipContext`, `TooltipTriggerStateContext`, `TreeContext`, `TreeStateContext`, `UNSTABLE_ToastStateContext`, `WizardContext`, `WizardStateContext`

Judgment: **gap**. See GAPS G1.

### 1g. Absent: other values (22)

| RAC export | Judgment | Reason |
|---|---|---|
| `CollectionBuilder` | gap (low) | public RAC API for authors of custom collection components; also absent: createLeafComponent, createBranchComponent |
| `DEFAULT_SLOT` | gap (medium) | needed to provide a slotted context value; the contract itself cites it (section 5) yet it cannot be imported from ui-v2 |
| `DIRECTORY_DRAG_TYPE` | gap (medium) | drag and drop helper: ui-v2 exports useDragAndDrop, useDrop and DropZone, whose handlers need it |
| `DefaultCollectionRenderer` | gap (low) | public value; needed with CollectionRendererContext for custom renderers |
| `Layout` | gap (low) | base class for a custom Virtualizer layout; ui-v2 exports the four concrete layouts only |
| `LayoutInfo` | gap (low) | as Layout |
| `Point` | gap (low) | as Layout |
| `Provider` | legitimate | multi-context convenience; no element; consumers can nest providers |
| `Rect` | gap (low) | as Layout |
| `RouterProvider` | gap (medium) | the only way to give Link, Tabs, Menu, Breadcrumbs, ListBox items client-side routing; recorded as "named, not re-exported" in rac-declined.json, which contradicts one-to-one |
| `SSRProvider` | legitimate | no-op on React 18+ (peer is React 19); has its own docs page |
| `Section` | legitimate | deprecated generic section; pattern sections are wrapped as dot parts |
| `Size` | gap (low) | as Layout |
| `TokenFieldValue` | gap (medium) | a class that consumers construct to hold a TokenField value (docs: TokenField, API); TokenField value/defaultValue/onChange are typed with it; ui-v2 stories import it from react-aria-components directly |
| `composeRenderProps` | gap (medium) | documented RAC utility for merging className/style functions (Styling page); ui-v2 uses it internally and accepts className functions, but does not export it |
| `createBranchComponent` | gap (low) | see CollectionBuilder |
| `createLeafComponent` | gap (low) | see CollectionBuilder |
| `getColorChannels` | gap (low) | colour utility; parseColor is exported, this sibling is not |
| `isDirectoryDropItem` | gap (medium) | as DIRECTORY_DRAG_TYPE |
| `isFileDropItem` | gap (medium) | as DIRECTORY_DRAG_TYPE |
| `isTextDropItem` | gap (medium) | as DIRECTORY_DRAG_TYPE |
| `setInteractionModality` | gap (low) | public utility in react-aria and RAC |

## 2. Hooks

| Set | Count | Exported by ui-v2 | Story under `abmex-ui-v2-hooks-*` (docs + at least one story) |
|---|---|---|---|
| `react-aria` 3.54.0 `use*` exports | 126 | 126 | 126 |
| `react-aria-components` 1.23.0 `use*` exports | 12 | 12 | 12 |
| union | 134 | 134 | 134 |
| ui-v2 own hooks (useButtonBehavior, useOverflowEdges, useReadlineKeys, useTabIndent) | 4 | 4 | 4 |

Misses: **none**. None of the 134 is wrapped: all are the identical function object (`===`) from react-aria or react-aria-components. Index has 138 hook titles, each with exactly 2 entries (1 docs, 1 story).

One id is not the lower-cased hook name: `useUNSAFE_PortalContext` is `abmex-ui-v2-hooks-useunsafe-portalcontext` (Storybook turns `_` into `-`). Any check that builds ids by lower-casing the name reports it missing.

The 134 hooks: `useAsyncList`, `useAutocomplete`, `useBreadcrumbItem`, `useBreadcrumbs`, `useButton`, `useCalendar`, `useCalendarCell`, `useCalendarGrid`, `useCalendarHeading`, `useCalendarMonthPicker`, `useCalendarYearPicker`, `useCheckbox`, `useCheckboxGroup`, `useCheckboxGroupItem`, `useClipboard`, `useCollator`, `useColorArea`, `useColorChannelField`, `useColorField`, `useColorSlider`, `useColorSwatch`, `useColorWheel`, `useComboBox`, `useContextMenu`, `useContextProps`, `useDateField`, `useDateFormatter`, `useDatePicker`, `useDateRangePicker`, `useDateSegment`, `useDialog`, `useDisclosure`, `useDrag`, `useDragAndDrop`, `useDraggableCollection`, `useDraggableItem`, `useDrop`, `useDropIndicator`, `useDroppableCollection`, `useDroppableItem`, `useField`, `useFilter`, `useFocus`, `useFocusManager`, `useFocusRing`, `useFocusVisible`, `useFocusWithin`, `useFocusable`, `useGridList`, `useGridListItem`, `useGridListSection`, `useGridListSelectionCheckbox`, `useHiddenSelect`, `useHover`, `useId`, `useInteractOutside`, `useIsSSR`, `useKeyboard`, `useLabel`, `useLandmark`, `useLink`, `useListBox`, `useListBoxSection`, `useListData`, `useListFormatter`, `useLocale`, `useLocalizedStringDictionary`, `useLocalizedStringFormatter`, `useLongPress`, `useMenu`, `useMenuItem`, `useMenuSection`, `useMenuTrigger`, `useMeter`, `useModal`, `useModalOverlay`, `useModalProvider`, `useMove`, `useNumberField`, `useNumberFormatter`, `useObjectRef`, `useOption`, `useOverlay`, `useOverlayPosition`, `useOverlayTrigger`, `usePopover`, `usePress`, `usePreventScroll`, `usePreviewTrigger`, `useProgressBar`, `useRadio`, `useRadioGroup`, `useRangeCalendar`, `useRenderProps`, `useSearchField`, `useSelect`, `useSeparator`, `useSlider`, `useSliderThumb`, `useSlottedContext`, `useSubmenuTrigger`, `useSwitch`, `useTab`, `useTabList`, `useTabPanel`, `useTable`, `useTableCell`, `useTableColumnHeader`, `useTableColumnResize`, `useTableHeaderRow`, `useTableOptions`, `useTableRow`, `useTableRowGroup`, `useTableSelectAllCheckbox`, `useTableSelectionCheckbox`, `useTag`, `useTagGroup`, `useTextField`, `useTimeField`, `useToast`, `useToastRegion`, `useToggleButton`, `useToggleButtonGroup`, `useToggleButtonGroupItem`, `useToken`, `useTokenField`, `useToolbar`, `useTooltip`, `useTooltipTrigger`, `useTree`, `useTreeData`, `useTreeItem`, `useUNSAFE_PortalContext`, `useVisuallyHidden`

## 3. Storybook entries and docs anatomy

- `index.json`: 1554 entries; 901 under `ABMEX/UI-v2` (401 docs, 500 stories); 401 titles = 263 component titles + 138 hook titles.
- Component titles: 75 roots at `ABMEX/UI-v2/<Root>`, 181 children at `ABMEX/UI-v2/<Root>/<Part>` under 40 roots, plus `ABMEX/UI-v2/Experimental/Toast` and its 6 children. Counting Toast as a root: 76 roots, 187 children under 41 roots.
- ui-v2 dot parts found at run time (capitalised static members of each exported root): **175**. Every one has a child title under its root. The other 6 children are the standalone trigger exports nested under their overlay: `Dialog/DialogTrigger`, `Menu/MenuTrigger`, `Menu/SubmenuTrigger`, `Popover/PreviewTrigger`, `Sheet/SheetTrigger`, `Tooltip/TooltipTrigger`. No child title lacks a root title.
- RAC capitalised, non-context value exports: **177**. With a Storybook title whose last segment is the RAC name: **144**. Without: **33**.

### 3a. RAC exports with no Storybook entry of their name (33)

| RAC export | Exported by ui-v2 | Verdict |
|---|---|---|
| `Autocomplete` | yes | gap: a documented component with its own docs page and anatomy, exported, invisible in Storybook |
| `Collection` | yes | gap (low): exported, invisible |
| `CollectionBuilder` | no | not exported: see 1g |
| `ColorPicker` | yes | gap: documented component, exported, invisible |
| `DEFAULT_SLOT` | no | not exported: see 1g |
| `DIRECTORY_DRAG_TYPE` | no | not exported: see 1g |
| `DefaultCollectionRenderer` | no | not exported: see 1g |
| `FileTrigger` | yes | gap: documented component, exported, invisible |
| `Focusable` | yes | gap (low): exported, invisible |
| `GridLayout` | yes | gap (low): class, exported, shown nowhere (no Virtualizer story) |
| `I18nProvider` | yes | gap (low): exported, invisible |
| `Layout` | no | not exported: see 1g |
| `LayoutInfo` | no | not exported: see 1g |
| `ListLayout` | yes | as GridLayout |
| `ModalOverlay` | no | not a part; see G3 |
| `Point` | no | not exported: see 1g |
| `Pressable` | yes | gap (low): exported, invisible |
| `Provider` | no | not exported: see 1g |
| `Rect` | no | not exported: see 1g |
| `RouterProvider` | no | not exported: see 1g |
| `SSRProvider` | no | not exported: see 1g |
| `Section` | no | not exported: see 1g |
| `SharedElement` | yes | gap: exported, invisible |
| `SharedElementTransition` | yes | gap: exported, invisible |
| `SheetBackdrop` | no | not a part; see G3 |
| `SheetOverlay` | no | not a part; see G3 |
| `Size` | no | not exported: see 1g |
| `TableLayout` | yes | as GridLayout |
| `TokenFieldValue` | no | not exported: see 1g |
| `UNSTABLE_ToastQueue` | experimental entry | class; driven by the Toast stories; acceptable |
| `Virtualizer` | yes | gap: documented component with a docs page, exported, invisible |
| `VisuallyHidden` | yes | gap (low): documented, exported, invisible |
| `WaterfallLayout` | yes | as GridLayout |

### 3b. Docs anatomy

80 docs pages have a component-like name; 62 return an `## API` section; **48** open it with an anatomy `tsx` block. Elements in those blocks: 319 occurrences, **298** unique (page, element, slot).

| Result | Unique elements |
|---|---|
| the page's own root, with a root story | 43 |
| a child story under that root (by RAC name or by slot name) | 169 |
| a standalone ui-v2 component with its own root story | 74 |
| exported by ui-v2 or nested under another root, no story under this page's root | 7 |
| no story under this root by my name matching | 5 |

The last two rows, one by one:

| Page | Element | Finding |
|---|---|---|
| Autocomplete | `<Autocomplete>` | exported, no story anywhere: gap |
| CheckboxGroup | `<CheckboxField>` | covered at `Checkbox/CheckboxField` |
| DateField | `<DateSegment>` | covered at `DateInput/DateSegment` (`DateInput.Segment`) |
| FileTrigger | `<FileTrigger>` | exported, no story anywhere: gap |
| Modal | `<DialogTrigger>` | covered at `Dialog/DialogTrigger` |
| Modal | `<ModalOverlay>` | no ui-v2 part: gap G3 |
| Popover | `<DialogTrigger>` | covered at `Dialog/DialogTrigger` |
| PreviewTrigger | `<PreviewTrigger>` | covered at `Popover/PreviewTrigger` |
| PreviewTrigger | `<Focusable>` | exported, no story anywhere: gap (low) |
| Sheet | `<SheetOverlay>` | no ui-v2 part: gap G3 |
| Sheet | `<SheetBackdrop>` | no ui-v2 part: gap G3 |
| TimeField | `<DateSegment>` | covered at `DateInput/DateSegment` |

Net: 292 of 298 anatomy elements map to a ui-v2 part or standalone component that has a story; 3 map to an export with no story (`Autocomplete`, `FileTrigger`, `Focusable`); 3 have no ui-v2 part at all (`ModalOverlay`, `SheetOverlay`, `SheetBackdrop`).

12 component pages have an API section and no anatomy block (single-element components): Button, ColorPicker, ColorSwatch, FocusRing, FocusScope, Form, Group, Link, Separator, ToggleButton, Virtualizer, VisuallyHidden. `FocusRing` and `FocusScope` are react-aria (not RAC) components; ui-v2 exports neither (section 7).

## 4. Props: RAC type against ui-v2 type

Method: the TypeScript compiler API over `packages/ui-v2/tsconfig.json`; for each pair, the first parameter type of the component's call signature on both sides; every RAC property looked up by name on the ui-v2 side; a shared property counts as narrowed when the printed types differ and the RAC type is not assignable to the ui-v2 type. `key` is ignored (React takes it from JSX, not from props).

Pairs compared: **262** (89 roots and standalone components, 173 dot parts; `Disclosure.Indicator` and `Select.Indicator` have no RAC counterpart). With no dropped, narrowed or newly required prop: **205**. With a difference: **57**. No RAC-optional prop became required anywhere.

### 4a. The 15 required components (root and every part)

| ui-v2 | RAC | RAC props | Dropped | Narrowed |
|---|---|---|---|---|
| `ListBox` | `ListBox` | 104 | none | none |
| `ListBox.Item` | `ListBoxItem` | 103 | none | none |
| `ListBox.Section` | `ListBoxSection` | 81 | none | none |
| `ListBox.LoadMoreItem` | `ListBoxLoadMoreItem` | 79 | none | none |
| `ListBox.DropIndicator` | `DropIndicator` | 7 | none | none |
| `Select` | `Select` | 110 | none | none |
| `Select.Label` | `Label` | 284 | none | none |
| `Select.Trigger` | `Button` | 115 | none | none |
| `Select.Value` | `SelectValue` | 281 | none | none |
| `Select.Popover` | `Popover` | 109 | none | none |
| `Select.ListBox` | `ListBox` | 104 | none | none |
| `Select.Description` | `Text` | 282 | `slot` | none |
| `Select.FieldError` | `FieldError` | 78 | none | none |
| `ComboBox` | `ComboBox` | 116 | none | none |
| `ComboBox.Label` | `Label` | 284 | none | none |
| `ComboBox.Input` | `Input` | 314 | none | none |
| `ComboBox.Button` | `Button` | 115 | none | none |
| `ComboBox.Value` | `ComboBoxValue` | 282 | none | none |
| `ComboBox.Popover` | `Popover` | 109 | none | none |
| `ComboBox.ListBox` | `ListBox` | 104 | none | none |
| `ComboBox.Description` | `Text` | 282 | `slot` | none |
| `ComboBox.FieldError` | `FieldError` | 78 | none | none |
| `Table` | `Table` | 100 | none | `ref` |
| `Table.Header` | `TableHeader` | 81 | none | `ref` |
| `Table.Column` | `Column` | 86 | none | `ref` |
| `Table.ColumnResizer` | `ColumnResizer` | 80 | none | none |
| `Table.Body` | `TableBody` | 79 | none | `ref` |
| `Table.Row` | `Row` | 104 | none | `ref` |
| `Table.Cell` | `Cell` | 81 | none | `ref` |
| `Table.Footer` | `TableFooter` | 77 | none | `ref` |
| `Table.LoadMoreItem` | `TableLoadMoreItem` | 80 | none | none |
| `Table.DropIndicator` | `DropIndicator` | 7 | none | none |
| `Tabs` | `Tabs` | 90 | none | none |
| `Tabs.List` | `TabList` | 82 | none | none |
| `Tabs.Tab` | `Tab` | 101 | none | none |
| `Tabs.Panels` | `TabPanels` | 78 | none | none |
| `Tabs.Panel` | `TabPanel` | 82 | none | none |
| `Menu` | `Menu` | 97 | none | none |
| `Menu.Item` | `MenuItem` | 102 | none | none |
| `Menu.Section` | `MenuSection` | 87 | none | none |
| `Menu.LoadMoreItem` | `MenuLoadMoreItem` | 79 | none | none |
| `DatePicker` | `DatePicker` | 114 | none | none |
| `DatePicker.Label` | `Label` | 284 | none | none |
| `DatePicker.Description` | `Text` | 282 | `slot` | none |
| `DatePicker.FieldError` | `FieldError` | 78 | none | none |
| `DatePicker.Group` | `Group` | 287 | none | none |
| `DatePicker.Input` | `DateInput` | 77 | none | none |
| `DatePicker.Button` | `Button` | 115 | none | none |
| `DatePicker.Popover` | `Popover` | 109 | none | none |
| `DatePicker.Dialog` | `Dialog` | 84 | none | none |
| `DatePicker.Calendar` | `Calendar` | 102 | none | `className`, `value`, `selectionMode`, `defaultValue`, `onChange`, `children`, `style`, `render` |
| `Calendar` | `Calendar` | 102 | none | none |
| `Calendar.Heading` | `CalendarHeading` | 284 | `ref` | none |
| `Calendar.Previous` | `Button` | 115 | `slot` | none |
| `Calendar.Next` | `Button` | 115 | `slot` | none |
| `Calendar.MonthPicker` | `CalendarMonthPicker` | 2 | none | none |
| `Calendar.YearPicker` | `CalendarYearPicker` | 3 | none | none |
| `Calendar.Grid` | `CalendarGrid` | 78 | `ref` | none |
| `Calendar.GridHeader` | `CalendarGridHeader` | 76 | `ref` | none |
| `Calendar.HeaderCell` | `CalendarHeaderCell` | 77 | `ref` | none |
| `Calendar.GridBody` | `CalendarGridBody` | 76 | `ref` | none |
| `Calendar.Cell` | `CalendarCell` | 80 | `ref` | none |
| `Checkbox` | `Checkbox` | 113 | none | none |
| `Checkbox.Field` | `CheckboxField` | 110 | none | none |
| `Checkbox.Button` | `CheckboxButton` | 80 | none | none |
| `RadioGroup` | `RadioGroup` | 98 | none | none |
| `RadioGroup.Label` | `Label` | 284 | none | none |
| `RadioGroup.Radio` | `Radio` | 99 | none | none |
| `RadioGroup.RadioField` | `RadioField` | 96 | none | none |
| `RadioGroup.RadioButton` | `RadioButton` | 79 | none | none |
| `RadioGroup.Description` | `Text` | 282 | `slot` | none |
| `RadioGroup.FieldError` | `FieldError` | 78 | none | none |
| `Switch` | `Switch` | 108 | none | none |
| `Switch.Field` | `SwitchField` | 109 | none | none |
| `Switch.Button` | `SwitchButton` | 80 | none | none |
| `Slider` | `Slider` | 92 | none | none |
| `Slider.Label` | `Label` | 284 | none | none |
| `Slider.Output` | `SliderOutput` | 76 | none | none |
| `Slider.Track` | `SliderTrack` | 79 | none | none |
| `Slider.Fill` | `SliderFill` | 80 | none | none |
| `Slider.Thumb` | `SliderThumb` | 99 | none | none |
| `Popover` | `Popover` | 109 | none | none |
| `Popover.Arrow` | `OverlayArrow` | 281 | none | none |
| `Tooltip` | `Tooltip` | 93 | none | none |
| `Tooltip.Arrow` | `OverlayArrow` | 281 | none | none |
| `Tree` | `Tree` | 102 | none | none |
| `Tree.Item` | `TreeItem` | 104 | none | none |
| `Tree.ItemContent` | `TreeItemContent` | 3 | `ref` | none |
| `Tree.Chevron` | `Button` | 115 | `slot` | none |
| `Tree.Section` | `TreeSection` | 81 | none | none |
| `Tree.Header` | `TreeHeader` | 75 | none | none |
| `Tree.LoadMoreItem` | `TreeLoadMoreItem` | 9 | none | none |
| `Tree.DropIndicator` | `DropIndicator` | 7 | none | none |

All 15 roots extend the RAC props type and accept every RAC prop. No prop is renamed. Differences inside the 15: `Table` and five Table parts narrow `ref`; six Calendar parts and `Tree.ItemContent` lose `ref`; `DatePicker.Calendar` is fixed to single selection; `slot` is removed from parts that preset it (`Calendar.Previous`/`Next`, `Select.Description`, `ComboBox.Description`, `DatePicker.Description`, `RadioGroup.Description`, `Tree.Chevron`).

### 4b. Every pair with a difference, all components (57)

| ui-v2 | RAC | Dropped | Narrowed (RAC type → ui-v2 type) |
|---|---|---|---|
| `Modal` | `Modal` | `render` |  |
| `Sheet` | `Sheet` | `render` |  |
| `Table` | `Table` |  | `ref`: `Ref<HTMLDivElement \| HTMLTableElement>` → `Ref<HTMLTableElement>` |
| `TokenField` | `TokenField` |  | `onChange`: `((value: T) => void)` → `((value: TokenFieldValue<any>) => void)` |
| `Calendar.Heading` | `CalendarHeading` | `ref` |  |
| `Calendar.Previous` | `Button` | `slot` |  |
| `Calendar.Next` | `Button` | `slot` |  |
| `Calendar.Grid` | `CalendarGrid` | `ref` |  |
| `Calendar.GridHeader` | `CalendarGridHeader` | `ref` |  |
| `Calendar.HeaderCell` | `CalendarHeaderCell` | `ref` |  |
| `Calendar.GridBody` | `CalendarGridBody` | `ref` |  |
| `Calendar.Cell` | `CalendarCell` | `ref` |  |
| `CheckboxGroup.Description` | `Text` | `slot` |  |
| `ColorField.Description` | `Text` | `slot` |  |
| `ComboBox.Description` | `Text` | `slot` |  |
| `DateField.Description` | `Text` | `slot` |  |
| `DateInput.Segment` | `DateSegment` |  | `ref`: `Ref<HTMLSpanElement>` → `Ref<HTMLDivElement>` |
| `DatePicker.Description` | `Text` | `slot` |  |
| `DatePicker.Calendar` | `Calendar` |  | `className`: `ClassNameOrFunction<CalendarRenderProps<M>>` → `ClassNameOrFunction<CalendarRenderProps<"single">>`<br>`value`: `CalendarValueType<T \| null, M>` → `DateValue \| null`<br>`selectionMode`: `M` → `"single"`<br>`defaultValue`: `CalendarValueType<T \| null, M>` → `DateValue \| null`<br>`onChange`: `((value: CalendarValueType<MappedDateValue<T>, M>) => void)` → `((value: DateValue) => void)`<br>`children`: `ChildrenOrFunction<CalendarRenderProps<M>>` → `ChildrenOrFunction<CalendarRenderProps<"single">>`<br>`style`: `StyleOrFunction<CalendarRenderProps<M>>` → `StyleOrFunction<CalendarRenderProps<"single">>`<br>`render`: `DOMRenderFunction<"div", CalendarRenderProps<M>>` → `DOMRenderFunction<"div", CalendarRenderProps<"single">>` |
| `DateRangePicker.Description` | `Text` | `slot` |  |
| `DateRangePicker.Start` | `DateInput` | `slot` |  |
| `DateRangePicker.End` | `DateInput` | `slot` |  |
| `DateRangePicker.RangeCalendar` | `RangeCalendar` |  | `onChange`: `((value: RangeValue<MappedDateValue<T>>) => void)` → `((value: RangeValue<DateValue>) => void)` |
| `Dialog.Title` | `Heading` | `slot` |  |
| `Dialog.Description` | `Text` | `slot` |  |
| `Dialog.Close` | `Button` | `slot` |  |
| `Disclosure.Trigger` | `Button` | `slot` |  |
| `NumberField.Increment` | `Button` | `slot` |  |
| `NumberField.Decrement` | `Button` | `slot` |  |
| `NumberField.Description` | `Text` | `slot` |  |
| `RadioGroup.Description` | `Text` | `slot` |  |
| `RangeCalendar.Heading` | `CalendarHeading` | `ref` |  |
| `RangeCalendar.Previous` | `Button` | `slot` |  |
| `RangeCalendar.Next` | `Button` | `slot` |  |
| `RangeCalendar.Grid` | `CalendarGrid` | `ref` |  |
| `RangeCalendar.GridHeader` | `CalendarGridHeader` | `ref` |  |
| `RangeCalendar.HeaderCell` | `CalendarHeaderCell` | `ref` |  |
| `RangeCalendar.GridBody` | `CalendarGridBody` | `ref` |  |
| `RangeCalendar.Cell` | `CalendarCell` | `ref` |  |
| `SearchField.Description` | `Text` | `slot` |  |
| `Select.Description` | `Text` | `slot` |  |
| `Table.Header` | `TableHeader` |  | `ref`: `Ref<HTMLTableSectionElement \| HTMLDivElement>` → `Ref<HTMLTableSectionElement>` |
| `Table.Column` | `Column` |  | `ref`: `Ref<HTMLTableCellElement \| HTMLDivElement>` → `Ref<HTMLTableCellElement>` |
| `Table.Body` | `TableBody` |  | `ref`: `Ref<HTMLTableSectionElement \| HTMLDivElement>` → `Ref<HTMLTableSectionElement>` |
| `Table.Row` | `Row` |  | `ref`: `Ref<HTMLDivElement \| HTMLTableRowElement>` → `Ref<HTMLTableRowElement>` |
| `Table.Cell` | `Cell` |  | `ref`: `Ref<HTMLTableCellElement \| HTMLDivElement>` → `Ref<HTMLTableCellElement>` |
| `Table.Footer` | `TableFooter` |  | `ref`: `Ref<HTMLTableSectionElement \| HTMLDivElement>` → `Ref<HTMLTableSectionElement>` |
| `TagGroup.Remove` | `Button` | `slot` |  |
| `TagGroup.Description` | `Text` | `slot` |  |
| `TagGroup.ErrorMessage` | `Text` | `slot` |  |
| `TextField.Description` | `Text` | `slot` |  |
| `TimeField.Description` | `Text` | `slot` |  |
| `TokenField.Description` | `Text` | `slot` |  |
| `Tree.ItemContent` | `TreeItemContent` | `ref` |  |
| `Tree.Chevron` | `Button` | `slot` |  |
| `Wizard.Previous` | `Button` | `slot` |  |
| `Wizard.Next` | `Button` | `slot` |  |

Reading of 4b:

- `slot` dropped on 31 parts: the part presets RAC's `slot`; deliberate, and the consumer cannot re-slot the part. Not a defect, but it is a narrowing of the RAC surface.
- `ref` dropped on 13 parts (`Calendar.*`/`RangeCalendar.*` Heading, Grid, GridHeader, HeaderCell, GridBody, Cell; `Tree.ItemContent`): the ui-v2 type is the bare RAC props interface without `RefAttributes`, so TypeScript rejects `ref` on these parts although RAC accepts it. Runtime passes it through. Type gap.
- `ref` narrowed on `Table`, `Table.Header`, `.Column`, `.Body`, `.Row`, `.Cell`, `.Footer`: the `HTMLDivElement` half of RAC's union is removed, which is the element a virtualized Table renders. `DateInput.Segment` types `ref` as `HTMLDivElement` where RAC renders and types a `span`: wrong, not merely narrow.
- `TokenField` loses RAC's type parameter: `onChange` receives `TokenFieldValue<any>`.
- `DatePicker.Calendar` fixes `M` to `"single"`; `DateRangePicker.RangeCalendar` fixes `T` to `DateValue`. Acceptable inside a picker.
- `Modal` and `Sheet` drop `render`. See G3.

### 4c. Render-prop state and data attributes (run time, jsdom)

Each row rendered the ui-v2 component with `className` and `style` as functions and read the DOM.

| Component | className fn called with RAC state (keys) | `abmex-*` identity kept | fn class applied | style fn applied | RAC data attributes on the element |
|---|---|---|---|---|---|
| `ListBox` | yes (14) | yes | yes | yes | `data-rac` `data-collection` `data-layout` `data-orientation` |
| `ListBox.Item` | yes (14) | yes | yes | yes | `data-rac` `data-collection` `data-key` `data-react-aria-pressable` `data-selected` `data-selection-mode` |
| `Select` | yes (7) | yes | yes | yes | `data-rac` `data-disabled` |
| `ComboBox` | yes (6) | yes | yes | yes | `data-rac` `data-invalid` |
| `Table` | yes (5) | yes | yes | yes | `data-rac` `data-collection` |
| `Table.Row` | yes (19) | yes | yes | yes | `data-rac` `data-collection` `data-key` `data-react-aria-pressable` `data-selected` `data-selection-mode` `data-level` |
| `Tabs` | yes (4) | yes | yes | yes | `data-rac` `data-orientation` |
| `Tabs.Tab` | yes (7) | yes | yes | yes | `data-rac` `data-collection` `data-key` `data-react-aria-pressable` `data-selected` |
| `Menu` | yes (2) | yes | yes | yes | `data-rac` `data-collection` |
| `DatePicker` | yes (9) | yes | yes | yes | `data-rac` `data-readonly` |
| `Calendar` | yes (4) | yes | yes | yes | `data-rac` |
| `Calendar.Cell` | yes (16) | yes | yes | yes | `data-react-aria-pressable` `data-selected` `data-today` `data-rac` |
| `Checkbox` | yes (11) | yes | yes | yes | `data-react-aria-pressable` `data-rac` `data-selected` |
| `RadioGroup` | yes (10) | yes | yes | yes | `data-rac` `data-orientation` |
| `RadioGroup.Radio` | yes (10) | yes | yes | yes | `data-react-aria-pressable` `data-rac` `data-selected` |
| `Switch` | yes (11) | yes | yes | yes | `data-react-aria-pressable` `data-rac` `data-selected` |
| `Slider` | yes (4) | yes | yes | yes | `data-rac` `data-orientation` `data-disabled` |
| `Slider.Thumb` | yes (7) | yes | yes | yes | `data-rac` `data-disabled` |
| `Popover` | not run in jsdom: `Cannot read properties of undefined (reading 'escape')` | | | | checked live instead (section 5) |
| `Tooltip` | yes (5) | yes | yes | yes | `data-rac` `data-placement` |
| `Tree` | yes (8) | yes | yes | yes | `data-rac` `data-collection` `data-selection-mode` |
| `Tree.Item` | yes (20) | yes | yes | yes | `data-collection` `data-key` `data-react-aria-pressable` `data-rac` `data-level` `data-selected` `data-selection-mode` |

Nothing is swallowed on the 15: state functions reach RAC, RAC's `data-*` attributes are on the same element as the `abmex-*` class, and `style` functions apply. `Popover` could not render in jsdom (`CSS.escape` is missing there); in the browser it carried `abmex-Popover` with `data-trigger` and `data-placement`, and `Popover.Arrow` carried `data-placement`.

One override found in the shared part helper (`contract.tsx`, `partOf`): `data-slot` is written after the consumer's props, so a consumer cannot set `data-slot` on a part. Deliberate by the contract, noted because it is the one attribute a part does overwrite.

## 5. Live checks

### 5a. Story iframes (11 ids, isolated browser, `iframe.html?id=<id>&viewMode=story`)

| Story id | Rendered | Console errors | Console warnings | Observed |
|---|---|---|---|---|
| `abmex-ui-v2-listbox--default` | yes | 1: `Failed to load resource: 404`, on the first page load of the session only; the resource was not identified (not in the performance entries) and did not recur | 0 | `abmex-ListBox`, `data-slot="list-box"` |
| `abmex-ui-v2-select-button--default` | yes | 0 | 0 | |
| `abmex-ui-v2-table-row--default` | yes | 0 | 0 | slots table, table-header, table-column, table-body, table-row, table-cell |
| `abmex-ui-v2-datepicker--default` | yes | 0 | 0 | slots date-picker, -label, -group, -input, date-input-segment, -button |
| `abmex-ui-v2-popover-overlayarrow--top` | yes | 0 | 0 | `abmex-Popover` with `data-trigger`, `data-placement`; `abmex-Popover-Arrow` with `data-placement` |
| `abmex-ui-v2-tree-treeitem--default` | yes | 0 | 0 | `abmex-Tree`, `abmex-Tree-Item` |
| `abmex-ui-v2-sheet--default` | yes, opened by a scripted click | 0 | 0 | `abmex-Sheet-Overlay`, `abmex-Sheet-Backdrop`, `abmex-Sheet`, `abmex-Sheet-Content` |
| `abmex-ui-v2-modal--default` | yes, opened by a scripted click | 0 | **1, three times**: `This modals state is controlled by a trigger, place onOpenChange on the trigger instead.` | `abmex-Modal-Overlay`, `abmex-Modal`, Dialog parts |
| `abmex-ui-v2-experimental-toast--default` | yes, toast raised by a scripted click | 0 | 0 | toast-region, -list, toast, -content, -title, -description, -close |
| `abmex-ui-v2-hooks-usebutton--example` | yes | 0 | 0 | |
| `abmex-ui-v2-hooks-usedraganddrop--default` | yes | 0 | 0 | |
| `abmex-ui-v2-hooks-usetable--example` | yes | 0 | 0 | |

Twelve rows because the Popover arrow story was loaded twice (the first read came before the story finished preparing). No story threw. The clicks were `element.click()` from a script, not real pointer input, and no screenshots were taken: this is a console and DOM check, not the release protocol's user-impersonation run.

### 5b. className default in Storybook MCP `docs-show` (all 263 component entries, not 5)

| Result | Count |
|---|---|
| Props block states `className?: … = 'abmex-<Name>'` | 64 |
| Props block describes the identity class in prose only, as the placeholder `abmex-<Root>-<Part>`; no default value | 175 |
| No mention of an `abmex-` class in the props block | 24 |

The five required samples (`abmex-ui-v2-listbox`, `-select`, `-checkbox`, `-table`, `-tabs`) and `-popover` all show the default (`abmex-ListBox`, `abmex-Select`, `abmex-Checkbox`, `abmex-Table`, `abmex-Tabs`, `abmex-Popover`).

No mention (24): `abmex-ui-v2-calendar-calendarmonthpicker`, `abmex-ui-v2-calendar-calendaryearpicker`, `abmex-ui-v2-codeblock`, `abmex-ui-v2-colorsystem`, `abmex-ui-v2-dialog-dialogtrigger`, `abmex-ui-v2-errorboundary`, `abmex-ui-v2-header`, `abmex-ui-v2-icon`, `abmex-ui-v2-keyboard`, `abmex-ui-v2-label`, `abmex-ui-v2-layoutcontainer`, `abmex-ui-v2-markdownrenderer`, `abmex-ui-v2-menu-menutrigger`, `abmex-ui-v2-menu-submenutrigger`, `abmex-ui-v2-navigationtree-navigationtreeitemcontent`, `abmex-ui-v2-popover-previewtrigger`, `abmex-ui-v2-rangecalendar-calendarmonthpicker`, `abmex-ui-v2-rangecalendar-calendaryearpicker`, `abmex-ui-v2-sheet-sheettrigger`, `abmex-ui-v2-statusdot`, `abmex-ui-v2-text`, `abmex-ui-v2-themeeditor`, `abmex-ui-v2-tooltip-tooltiptrigger`, `abmex-ui-v2-tree-treeitemcontent`

## 6. react-aria non-hook exports (information; outside the hook scope of item 2)

react-aria 3.54.0 exports 34 values that are not hooks.

Present (6): `Collection`, `Focusable`, `I18nProvider`, `Pressable`, `VisuallyHidden`, `isRTL`

Absent (28): `CollectionBuilder`, `DIRECTORY_DRAG_TYPE`, `DismissButton`, `DragPreview`, `FocusRing`, `FocusScope`, `HiddenSelect`, `ListDropTargetDelegate`, `ListKeyboardDelegate`, `ModalProvider`, `Overlay`, `OverlayContainer`, `OverlayProvider`, `RouterProvider`, `SSRProvider`, `UNSAFE_PortalProvider`, `chain`, `createBranchComponent`, `createLeafComponent`, `getSelection`, `isDirectoryDropItem`, `isFileDropItem`, `isTextDropItem`, `mergeProps`, `mergeRefs`, `setInteractionModality`, `setTokenFieldSelection`, `tokenFieldPositionToDOMRange`

`FocusRing` and `FocusScope` have their own React Aria docs pages. `mergeProps` is the documented way to combine hook props, and ui-v2 exports the hooks that need it. If the one-to-one ruling covers react-aria as well as RAC, these 28 are gaps; the ruling as given to this audit names hooks only, so they are listed and not ranked.

## GAPS

Ranked by severity. Names are exact.

### G1. High: no RAC context is exported (112)

Every RAC export ending in `Context` is absent from ui-v2 (list in 1f). RAC documents these as the public way to configure or replace a component from outside (each component page's custom-composition material, and the Customization page). ui-v2 exports `useContextProps` and `useSlottedContext`, both of which take a RAC context as their first argument, and has a story for each, yet exports no context to pass them. A consumer who wants to provide `ButtonContext`, read `SelectStateContext` or `OverlayTriggerStateContext`, or build a custom part must import from `react-aria-components` directly. No decision record declines contexts: `rac-declined.json` and `docs/verification/parts.md` exclude them from the scan by pattern and never mention them. The contract (section 6, N3) relies on RAC contexts and still does not export one.

### G2. High: 15 RAC values exported by ui-v2 are invisible in Storybook

`Autocomplete`, `Collection`, `ColorPicker`, `FileTrigger`, `Focusable`, `I18nProvider`, `Pressable`, `SharedElementTransition`, `SharedElement`, `Virtualizer`, `VisuallyHidden`, `GridLayout`, `ListLayout`, `TableLayout`, `WaterfallLayout`.

The requirement is that everything is visible under ABMEX/UI-v2. `rac-declined.json` records the first 11 as "renders no element … no manifest or story module" and the four layouts as "not a component". That is a reason they have no styling manifest; it is not a reason they have no documentation entry. Autocomplete, ColorPicker, FileTrigger, Virtualizer and VisuallyHidden each have their own React Aria docs page, and three of them head a docs anatomy. ui-v2's own `ComponentDefaultsProvider` has no entry either.

### G3. Medium: three RAC components are folded into a root and lose props

`ModalOverlay`, `SheetOverlay`, `SheetBackdrop` are not exported and are not dot parts. Consequences, read from `Modal.tsx` and `Sheet.tsx`:

- `Modal`: `render` is omitted from the props type. `ModalOverlay`'s own `className` function and `style` function of render state are unreachable (the overlay class is a fixed string); `slotProps.overlay` replaces them.
- `Sheet`: `render` is omitted for both `Sheet` and `SheetOverlay`. `SheetOverlay`'s `className` function and `style` are unreachable. `SheetBackdrop`'s `swipeAnimation`, `swipeAnimationRange`, `style` and `render` are unreachable.
- `Sheet` `slotProps.overlay` and `slotProps.backdrop` are typed as full `HTMLAttributes<HTMLDivElement>`, but the code keeps only `.className` of the merged result; `id`, `style`, event handlers and `data-*` given there are silently discarded. This is from reading the source (`mergeSlotProps(...).className`); jsdom could not render Sheet to confirm it at run time.
- `Sheet` sends every prop except `swipeAnimation`, `swipeAnimationRange`, `stackAnimation`, `overscrollPadding`, `className`, `style`, `children` and `ref` to `SheetOverlay`. RAC's `Sheet` accepts global DOM attributes of its own (`id`, `data-*`, events); in ui-v2 they land on the overlay element. Also from source only.

### G4. Medium: `GridLayout` is not RAC's `GridLayout`

`@abmex/ui-v2` `GridLayout !== require('react-aria-components').GridLayout` (run-time check). ui-v2 re-exports from the subpath `react-aria-components/Virtualizer`, which exports react-stately's base class; RAC's main entry exports its own subclass (`dist/types/src/GridLayout.d.ts`: `class GridLayout extends BaseGridLayout implements LayoutOptionsDelegate`, adding `useLayoutOptions()`). `ListLayout`, `WaterfallLayout` and `TableLayout` are identical on both paths. `rac-declined.json` calls all four "re-exported unchanged"; for `GridLayout` that is true of the subpath and false of the package a consumer compares against. The type `TableLayoutProps` is not re-exported.

### G5. Medium: public utilities a ui-v2 consumer needs and cannot import

`RouterProvider`, `TokenFieldValue`, `composeRenderProps`, `DEFAULT_SLOT`, `DIRECTORY_DRAG_TYPE`, `isFileDropItem`, `isTextDropItem`, `isDirectoryDropItem`. Reasons per name in 1g. ui-v2's own stories import `TokenFieldValue` from `react-aria-components` (4 story files), which shows the hole.

### G6. Low: remaining absent values

`CollectionBuilder`, `createLeafComponent`, `createBranchComponent`, `DefaultCollectionRenderer`, `Layout`, `LayoutInfo`, `Point`, `Rect`, `Size`, `getColorChannels`, `setInteractionModality`. Judged legitimate absences: `Provider`, `SSRProvider`, `Section`.

### G7. Low: Toast is outside the package root

`UNSTABLE_Toast`, `UNSTABLE_ToastContent`, `UNSTABLE_ToastList`, `UNSTABLE_ToastRegion`, `UNSTABLE_ToastQueue` are reachable only from `@abmex/ui-v2/experimental/Toast`, and the Storybook entry is `ABMEX/UI-v2/Experimental/Toast`. Defensible while RAC marks them unstable; it is still not one-to-one. `UNSTABLE_ToastStateContext` is absent (part of G1).

### G8. Low: type-level differences (section 4b)

- `ref` missing from the props type: `Calendar.Heading`, `.Grid`, `.GridHeader`, `.HeaderCell`, `.GridBody`, `.Cell`; the same six on `RangeCalendar`; `Tree.ItemContent`.
- `ref` narrowed: `Table`, `Table.Header`, `.Column`, `.Body`, `.Row`, `.Cell`, `.Footer` (no `HTMLDivElement`).
- `ref` wrong element: `DateInput.Segment` (`HTMLDivElement`, RAC: `HTMLSpanElement`).
- Type parameter lost: `TokenField` (`onChange` gets `TokenFieldValue<any>`).
- `slot` removed from 31 preset-slot parts (listed in 4b).

### G9. Low: className default is documented for roots only

64 entries document `= 'abmex-<Name>'`. 175 part entries carry the placeholder sentence "identity class `abmex-<Root>-<Part>`" with no concrete value and no default, although every part applies a concrete class (for example `abmex-ListBox-Item`, seen in the DOM). 12 root entries say nothing about it: `abmex-ui-v2-header`, `-label`, `-text`, `-keyboard`, `-icon`, `-statusdot`, `-layoutcontainer`, `-errorboundary`, `-codeblock`, `-colorsystem`, `-markdownrenderer`, `-themeeditor`; the first eight do apply an `abmex-<Name>` class in source. The other 12 silent entries are triggers, month and year pickers and item-content parts.

### G10. Low: the Modal default story warns

`abmex-ui-v2-modal--default` logs RAC's "This modals state is controlled by a trigger, place onOpenChange on the trigger instead." three times on open: `Modal.stories.tsx:10` sets `args.onOpenChange: fn()`, which reaches a Modal inside a DialogTrigger.

## DISAGREEMENTS with docs/verification/*.md

| # | Document | Its claim | Found here |
|---|---|---|---|
| D1 | `parts.md` Counts | "RAC component exports scanned (capitalised, not a context): **174** … Declined with a governing rule: **30**. Missing: **0**." | Capitalised, non-context RAC value exports: **177**. With a story of their name: 144 (agrees). Without: **33**. The three it did not scan: `DEFAULT_SLOT`, `DIRECTORY_DRAG_TYPE`, `DefaultCollectionRenderer`. They are not components, but they are in neither the sidebar nor `rac-declined.json`, so "Missing: 0" holds only because the scan filter dropped them. |
| D2 | `parts.md` Counts, `rac-declined.json` | 30 exports "declined with a governing rule"; nothing missing | 15 of the 30 are exported by ui-v2 and have no Storybook entry (G2). The rule cited (no manifest for a component that renders no element) does not govern Storybook visibility. Under the requirement given to this audit they are missing, not declined. |
| D3 | `parts.md` scope | Scans component exports only | 112 contexts and 11 other values are never scanned by any matrix (`DEFAULT_SLOT`, `DIRECTORY_DRAG_TYPE`, `DefaultCollectionRenderer`, `composeRenderProps`, `createBranchComponent`, `createLeafComponent`, `getColorChannels`, `isDirectoryDropItem`, `isFileDropItem`, `isTextDropItem`, `setInteractionModality`). A reader of "Missing: 0" would conclude the RAC surface is covered; 134 exports are absent (G1, G5, G6). |
| D4 | `rac-declined.json`, `parts.md` row `GridLayout` | "a Virtualizer layout class, re-exported unchanged" | Not the class RAC's main entry exports (G4). |
| D5 | `rac-declined.json` `TokenFieldValue` | "Not a component: the class that models a TokenField's value" (treated as needing nothing) | Correct that it is a class; it is public, consumers construct it, and ui-v2 does not export it (G5). |
| D6 | `rac-declined.json` `RouterProvider` | "ui-v2 names it as the routing mechanism and does not re-export it" | Recorded as a decision, and it contradicts the one-to-one ruling (G5). |
| D7 | `parts.md` section 2 | 298 anatomy elements: covered 270, standalone 22, declined 6 | 298 unique elements and the same 6 exceptions: agreed. The 270/22 split is not reproduced: by the rule "the element is a standalone ui-v2 root, not a child story of this page's root" this audit counts 74 standalone, 43 roots and 175 child or cross-root parts. A difference of definition; no element changes from covered to missing. |
| D8 | `codeblocks.md` Scope and Counts | "every `type: "story"` entry … (604 stories, 267 Docs pages)"; ABMEX/UI-v2 **142** stories; "No item is missing or declined." | Live index: **962** stories and 592 docs entries; ABMEX/UI-v2 **500** stories. The matrix contains 142 `abmex-ui-v2-` ids and **0** `abmex-ui-v2-hooks-` ids. 358 ui-v2 stories (every hook story and the part stories added after 2026-12-10) are outside the code-block matrix. The other groups agree (AI 153, UI 195, Tokens 12, Theme 6, React Aria 91, Checks 5). |
| D9 | `hooks-components.md` | "112 scanned, 82 covered, **30 declined**, 0 missing" | The 30 are not declined: each is exported and has a story, and is covered by `hooks-behavior.md` or `hooks-rac.md`. "Declined" there means "another matrix's scope". The totals agree: 82 + 40 + 4 react-aria hooks in the RAC matrix = 126. |
| D10 | `parts.md` sources | Storybook MCP on port 43197 | The server serving this branch is on 43188. Counts agree (263 component entries). |

Agreements, for the record: `hooks-rac.md` (12 RAC hooks, 4 generic hooks, all exported with stories); `hooks-behavior.md` (126 react-aria hooks, 40 in scope, 40 covered); `parts.md` 76 roots, 187 children under 41 roots, 263 entries, 144 exports with a story of their name, 48 anatomy pages, 298 elements.

## NOT VERIFIED

- `docs/verification/tailwind.md` (state attribute → plugin variant → token): not re-derived. Only the 15 components in 4c were checked for state pass-through, and only that RAC's data attributes and state functions reach the DOM, not that each state has a Tailwind variant in a recipe.
- `codeblocks.md` behaviour (formatting of each Code panel): only its story count was compared.
- Sheet and Modal `slotProps` and prop routing at run time (G3): jsdom lacks `CSS.escape`, so both failed to render there; findings are from source. Popover likewise failed in jsdom and was checked in the browser instead.
- Live rendering: 11 of 500 ui-v2 stories. The other 489 were not opened.
- The one 404 on the first iframe load: resource not identified.
- `parts.md`'s "64 component pages that have an API section": this audit queried 80 pages chosen by name pattern and found 62 with an API section; the two sets were not reconciled.
- Parts' props for the 53 name-matched (not `partOf`-parsed) part → RAC pairs rest on a name match checked by eye.
- The built package (`dist`) was not inspected; all findings are against `src`.

## Resolution (2026-12-12)

What closed each gap and disagreement above, on branch `feat/ui-v2-storybook` (`git log 72876fa..HEAD`). Every line was checked again against the tree on 2026-12-19 at `7271ee7` and later, by the means named in it; nothing is copied from a commit message. "Run-time check" is a throwaway vitest file that imported `react-aria-components` 1.23.0, `react-aria` 3.54.0 and `packages/ui-v2/src/index.ts` and compared `Object.keys` and object identity (the method of `exports-coverage.test.ts`). "Build" is `apps/storybook/storybook-static` built from `7271ee7`: 987 stories, 611 docs pages.

Run-time check, in numbers: RAC value exports **311**; exported by ui-v2 under the same name **247** (170 the identical object, 77 an ABMEX wrapper, all 77 recorded in `__tests__/exports/exports-map.json`); the other **64** are offered as dot parts of a root only (`ListBoxItem` is `ListBox.Item`), each with a child story. Declined: 0. react-aria value exports **160**; exported by ui-v2 **160**, all the identical object. As of 2026-12-19 the 64 are also root exports under RAC's names (`src/rac-names.ts`), so 311 of 311 names import from the package root.

### Gaps

| # | Status | What closed it | How it was checked |
|---|---|---|---|
| G1 | closed | `94d1116`: each context is re-exported from the index of the folder it configures, and from the root. Held by `contract/exports-coverage.test.ts`. | Run-time check: 112 of 112 RAC contexts are in ui-v2 and identical. `components/Button/Button.context.test.tsx` provides `ButtonContext` to the ABMEX Button. |
| G2 | closed | `df21903`: story modules for the 10 re-export folders, `SharedElement` and the 4 layouts; `ComponentDefaultsProvider` is on the docs page `ABMEX/UI-v2/Contexts and utilities`. | Build index holds all 15 `abmex-ui-v2-*--docs` ids and `abmex-ui-v2-contexts-and-utilities--docs`. `parts.md` (regenerated): 162 covered by a story, 15 by the docs page, 0 by neither. |
| G3 | closed in part | `7ebb48c`: `Modal.Overlay`, `Sheet.Overlay`, `Sheet.Backdrop` are parts with stories (`ModalOverlay.stories.tsx`, `SheetOverlay.stories.tsx`, `SheetBackdrop.stories.tsx`); `ModalOverlay`, `SheetOverlay`, `SheetBackdrop` are also root exports. `render` is back in the `Sheet` props type; `slotProps.overlay` forwards every key (`Sheet.tsx`, `mergeSlotProps` in a `render`). | Run-time check: the three names are exported (wrappers) and the three parts are functions. Build index holds the three part ids. Props: `rac-props-parity.ts` compiles. Two points stay open, below. |
| G4 | closed | `94d1116`: `components/Virtualizer/index.ts` takes `GridLayout` from RAC's main entry and exports the type `TableLayoutProps`. | Run-time check: `GridLayout === require('react-aria-components').GridLayout` is true. |
| G5 | closed | `94d1116`: `utilities.ts` and the folder indexes. | Run-time check: all 8 names identical to RAC's. |
| G6 | closed | `94d1116`. The three the audit judged legitimate absences (`Provider`, `SSRProvider`, `Section`) are exported too, under the one-to-one ruling. | Run-time check: all 14 names identical to RAC's. Each has a line on the docs page (`parts.md` section 1). |
| G7 | closed | `94d1116`: the five `UNSTABLE_Toast*` names and `UNSTABLE_ToastStateContext` are root exports. | Run-time check: `UNSTABLE_Toast`, `-Content`, `-List`, `-Region` are recorded wrappers; `UNSTABLE_ToastQueue` and `UNSTABLE_ToastStateContext` are identical. The Storybook entry is still `ABMEX/UI-v2/Experimental/Toast`. |
| G8 | closed | `9d06e93`: `contract/rac-props-parity.test.ts` writes `__tests__/rac-props-parity.ts` (292 pair lines and two negative cases); `tsc --noEmit` fails on a dropped or narrowed prop. | The generated file is current and the package typecheck passes in `pnpm check` (run for this section). The individual `ref` and `slot` cases of section 4b were not re-read one by one: the type test is the evidence. |
| G9 | closed | `df21903`: each part documents its concrete identity class. | Build manifest `manifests/components.json`: of 281 ui-v2 component entries, 254 document `className` with an `abmex-*` default, none with a wrong one; the 12 roots the audit named all do. 2 have `className` and no default (`SharedElement`, `VisuallyHidden`: RAC's objects, no ABMEX class); 25 have no `className` prop (triggers, pickers, item-content parts, element-less re-exports, layout classes). |
| G10 | closed | `df21903`: `Modal.stories.tsx` passes `onOpenChange` to `DialogTrigger`. | Build, Chrome: `abmex-ui-v2-modal--default` opened by a click; the dialog is shown and the console holds no React Aria warning. |

### Disagreements

| # | Status | What closed it | How it was checked |
|---|---|---|---|
| D1 | closed | `4722a28`, then `scripts/gen-parts-matrix.mjs` as fixed on 2026-12-19. | `parts.md` scans 177 capitalised non-context values and 134 others: 311. `DEFAULT_SLOT`, `DIRECTORY_DRAG_TYPE` and `DefaultCollectionRenderer` each have a row. |
| D2 | closed | `df21903`, `a7591fb`, `07445ae`: the 15 have stories; `rac-declined.json` is empty and its comment states the rule. | `parts-coverage.test.ts` passes and fails a name that is declined yet exported. The generator stops on a row covered by neither a story nor the docs page. |
| D3 | closed | `4722a28`: `parts.md` section 1b lists the 112 contexts, 10 lower-case values and 12 hooks. | Regenerated: 12 covered by a story, 122 by the docs page, 0 by neither. The contexts are covered because the page lists them from the installed package when it renders; that list was read in source (`ContextsAndUtilitiesExamples.tsx`), not counted in a browser. |
| D4 | closed | G4. | `parts.md` row `GridLayout` cites `components/Virtualizer/index.ts:9`, the main-entry export. |
| D5 | closed | G5. | `TokenFieldValue` is exported from `components/TokenField/index.ts` and is on the docs page. |
| D6 | closed | G5. | `RouterProvider` is identical to RAC's and is on the docs page. |
| D7 | open as a difference of definition | Nothing: the generator keeps its rule (an element is "standalone" only when the page's root has no part for it). | Regenerated: 298 elements, 276 covered, 22 standalone, 0 declined. The audit's 74/43/175 split is not reproduced, as before. |
| D8 | closed | `a7591fb`: `codeblocks.md` is generated by `scripts/generate-codeblocks-matrix.mjs` from the report of `tests/browser/storybook-controls.test.mjs`. | Regenerated on 2026-12-19 over the build: 987 stories, 0 failing; 611 docs pages, 0 failing; `--check` reports the document current. |
| D9 | closed | `hooks-components.md` says "30 covered by another matrix … None of the 30 is declined". | Read in the file. |
| D10 | closed | The generator reads a Storybook index given by `--index`; no port is recorded. | `parts.md` sources row names `apps/storybook/storybook-static/index.json` (1598 entries). |

### Still open

- **RAC 1.23.0 `SheetBackdrop` ignores `render`** (upstream). RAC types the prop and does not apply it; `Sheet.Backdrop` passes it through and documents that (`68039d8`, `Sheet.tsx`). Nothing in ui-v2 can close it.
- **A one-element `Sheet` routes DOM attributes to the overlay.** `<Sheet>` outside a `Sheet.Overlay` sends every prop except the swipe and stack animation props, `className`, `style`, `children`, `render` and `ref` to the overlay it renders (`Sheet.tsx`, `Root`), so `id`, `data-*` and event handlers given to `Sheet` land on the overlay element. Read from source; not run. The explicit form (`Sheet.Overlay` around `Sheet`) routes them to the sheet.
- **Hooks matrices.** `hooks-components.md`, `hooks-behavior.md` and `hooks-rac.md` are written by hand: only D9's sentence changed. `hooks-behavior.md` counts "126 hooks" where react-aria has 160 value exports (126 hooks and 34 others), and none of the three says that the non-hook react-aria values are held by `exports-coverage.test.ts` and shown on the docs page. `hooks-rac.md` still marks three `@abmex/ui` hooks "declined" (AI domain), which is a scope statement, not a React Aria gap.
- **No per-component entry path for the root utilities.** `package.json` exports `.`, `./<Component>` and `./experimental/<Name>`. The values in `src/utilities.ts` (`Provider`, `DEFAULT_SLOT`, `composeRenderProps`, `RouterProvider`, `SSRProvider`, `mergeProps`, `FocusScope` and the rest) can be imported from the package root only.
- **Closed 2026-12-19: the 64 dot-part names now import from the root.** `packages/ui-v2/src/rac-names.ts` exports each under RAC's name as the same object as its part (`ListBoxItem === ListBox.Item`), so all 311 react-aria-components names resolve from `@abmex/ui-v2`. `contract/exports-coverage.test.ts` fails when a recorded part has no such name, and the type parity test covers the 64 names.
- **D7**, as in the table.
- **Not verified, as in the audit:** `tailwind.md`; the built package (`dist`); live rendering of every story beyond the code and controls check; the one 404 on an iframe load (seen again on 2026-12-19 on a dev server and on the static build; the resource was not identified).

Also fixed on 2026-12-19, outside the audit: a ListBox, GridList, Tree, Menu or Table inside `<Virtualizer>` could not scroll without a consumer override (`7271ee7`).
