# Verification: React Aria Components parts in the ABMEX/UI-v2 sidebar

Scope `parts` of the API evidence phase (owner directive 2026-12-10). Every row is drawn from a primary source; nothing is from memory. The React Aria docs anatomy was read on **2026-12-10**; the package exports, the ui-v2 sources and the Storybook ids were read again on **2026-12-12**, after the eight parts first recorded as declined (CheckboxField, CheckboxButton, RadioField, RadioButton, SwitchField, SwitchButton, OverlayArrow, DropIndicator) were built on the owner's ruling that ui-v2 mirrors React Aria Components one-to-one. `DropIndicator` is in no docs anatomy block; its docs are the `dnd` page (API, DropIndicator), and RAC accepts `dragAndDropHooks` on GridList, ListBox, Table and Tree only (`dist/types/src/*.d.ts`), so those four roots carry it.

| Source | Version | How it was read |
|---|---|---|
| `react-aria-components` | 1.23.0 | `Object.keys(require('react-aria-components'))` from `apps/storybook`, and `dist/types/exports/index.d.ts` |
| `react-aria` | 3.54.0 | installed with it |
| React Aria docs | `@react-aria/mcp` 1.2.1 | `list_react_aria_pages` (216 pages), then `get_react_aria_page_info` and `get_react_aria_page {section_name: "API"}` for all 64 component pages that have an API section |
| Storybook | 11.0.3 | Storybook MCP `docs-list` on this branch's dev server (port 43197): 263 `abmex-ui-v2-*` component entries (the `abmex-ui-v2-hooks-*` entries are the hooks matrices' scope). The 15 entries added on 2026-12-12 were read from `index.json` of this branch's dev server (port 43191): 278 component entries and the docs page `abmex-ui-v2-contexts-and-utilities` |

The 1.23.0 docs have no section named "Anatomy". Each component page opens its **API** section with the anatomy as a `tsx` block, followed by one props table per part; "anatomy" below means that block and "API table" a `###` heading of that section.

## Counts

- ABMEX/UI-v2 sidebar: **86 roots**, **192 child entries** under **43** of them, and one docs page (`ABMEX/UI-v2/Contexts and utilities`). 43 roots have no subcomponents (their folder exports no part, which `stories.test.tsx` checks). Ten of the roots are React Aria components that ui-v2 re-exports unchanged (Autocomplete, Collection, ColorPicker, FileTrigger, Focusable, I18nProvider, Pressable, SharedElementTransition, Virtualizer, VisuallyHidden); they and their five children (SharedElement, and the four Virtualizer layouts) got their entries on 2026-12-12.
- RAC component exports scanned (capitalised, not a context): **174**. Covered by a story of their own RAC name: **159**. Declined with a governing rule: **15**. Missing: **0**. None of the 15 is exported by ui-v2: 3 are rendered inside a ui-v2 root (ModalOverlay, SheetOverlay, SheetBackdrop), 1 is exported under another name from the experimental Toast entry (UNSTABLE_ToastQueue), and 11 are not exported (Section, CollectionBuilder, Provider, SSRProvider, RouterProvider, TokenFieldValue, Layout, LayoutInfo, Size, Rect, Point). Until 2026-12-12 this file also recorded as declined 15 exports that ui-v2 does export and that had no Storybook entry; the independent audit (`independent-audit.md`, G2 and D2) found that a missing entry, not a declined one, and each now has a story.
- Docs anatomy elements scanned (48 pages with an anatomy block): **298**. declined: 3; covered: 273; standalone: 22.
- Child entries that document an ABMEX-only part (no RAC element of that name or slot): 2, listed last.

Kept true by `packages/ui-v2/src/contract/parts-coverage.test.ts` (in `pnpm test`): it reads the export list from the installed package and fails when an export has neither a story of its name nor a reason in `packages/ui-v2/src/contract/__tests__/parts/rac-declined.json`; its negative case removes one reason and expects the failure. Since 2026-12-12 it also fails when a declined name is exported by the ui-v2 package root (everything ui-v2 exports is visible in Storybook; "declined" is only for what ui-v2 does not export), and counts an exported class or provider with nothing to render as covered when the docs page `ABMEX/UI-v2/Contexts and utilities` lists it. `stories.test.tsx` checks the other direction: every part a ui-v2 folder exports has a child story whose component is that part, for the element-less re-export folders too; `manifests.test.ts` requires each such folder to carry its root story module.

File paths in the ui-v2 column are under `packages/ui-v2/src/`; `.d.ts` paths under `react-aria-components/dist/types/exports/`. Story ids are the ids `docs-list` returned.

## 1. Every RAC component export

| RAC export | Export evidence (.d.ts) | React Aria docs page (section API) | ui-v2 part (file:line) | Storybook id (docs-list) | Status |
|---|---|---|---|---|---|
| `Autocomplete` | index.d.ts:2 ← `../src/Autocomplete` | Autocomplete (anatomy, API table) | `Autocomplete` components/Autocomplete/index.ts:6 (RAC's, re-exported unchanged) | `abmex-ui-v2-autocomplete` | covered (root) |
| `Breadcrumbs` | index.d.ts:3 ← `../src/Breadcrumbs` | Breadcrumbs (anatomy, API table) | `Breadcrumbs` components/Breadcrumbs/Breadcrumbs.tsx:55 | `abmex-ui-v2-breadcrumbs` | covered (root) |
| `Breadcrumb` | index.d.ts:3 ← `../src/Breadcrumbs` | Breadcrumbs (anatomy, API table) | `Breadcrumbs.Item` components/Breadcrumbs/Breadcrumbs.tsx:56 | `abmex-ui-v2-breadcrumbs-breadcrumb` | covered (1 child) |
| `Button` | index.d.ts:4 ← `../src/Button` | Calendar (anatomy); ComboBox (anatomy); DatePicker (anatomy); DateRangePicker (anatomy); Disclosure (anatomy); FileTrigger (anatomy); GridList (anatomy); Menu (anatomy); Modal (anatomy); NavigationTree (anatomy); NumberField (anatomy); Popover (anatomy); PreviewTrigger (anatomy); RangeCalendar (anatomy); SearchField (anatomy); Select (anatomy); Sheet (anatomy); Table (anatomy); TagGroup (anatomy); Toast (anatomy); Toolbar (anatomy); Tooltip (anatomy); Tree (anatomy); Wizard (anatomy) | `Button` components/Button/Button.tsx:56<br>`ComboBox.Button` components/ComboBox/ComboBox.tsx:87<br>`DatePicker.Button` components/DatePicker/DatePicker.tsx:61<br>`DateRangePicker.Button` components/DateRangePicker/DateRangePicker.tsx:63<br>`SearchField.Button` components/SearchField/SearchField.tsx:59<br>`Select.Trigger` components/Select/Select.tsx:111 | `abmex-ui-v2-button`<br>`abmex-ui-v2-combobox-button`<br>`abmex-ui-v2-datepicker-button`<br>`abmex-ui-v2-daterangepicker-button`<br>`abmex-ui-v2-searchfield-button`<br>`abmex-ui-v2-select-button` | covered (root + 5 child) |
| `Calendar` | index.d.ts:5 ← `../src/Calendar` | Calendar (anatomy, API table); DatePicker (anatomy) | `Calendar` components/Calendar/Calendar.tsx:163<br>`DatePicker.Calendar` components/DatePicker/DatePicker.tsx:64 | `abmex-ui-v2-calendar`<br>`abmex-ui-v2-datepicker-calendar` | covered (root + 1 child) |
| `CalendarGrid` | index.d.ts:5 ← `../src/Calendar` | Calendar (anatomy, API table); RangeCalendar (anatomy, API table) | `Calendar.Grid` components/Calendar/Calendar.tsx:100<br>`RangeCalendar.Grid` components/Calendar/Calendar.tsx:100 | `abmex-ui-v2-calendar-calendargrid`<br>`abmex-ui-v2-rangecalendar-calendargrid` | covered (2 child) |
| `CalendarGridHeader` | index.d.ts:5 ← `../src/Calendar` | Calendar (anatomy, API table); RangeCalendar (anatomy, API table) | `Calendar.GridHeader` components/Calendar/Calendar.tsx:101<br>`RangeCalendar.GridHeader` components/Calendar/Calendar.tsx:101 | `abmex-ui-v2-calendar-calendargridheader`<br>`abmex-ui-v2-rangecalendar-calendargridheader` | covered (2 child) |
| `CalendarGridBody` | index.d.ts:5 ← `../src/Calendar` | Calendar (anatomy, API table); RangeCalendar (anatomy, API table) | `Calendar.GridBody` components/Calendar/Calendar.tsx:103<br>`RangeCalendar.GridBody` components/Calendar/Calendar.tsx:103 | `abmex-ui-v2-calendar-calendargridbody`<br>`abmex-ui-v2-rangecalendar-calendargridbody` | covered (2 child) |
| `CalendarHeaderCell` | index.d.ts:5 ← `../src/Calendar` | Calendar (anatomy, API table); RangeCalendar (anatomy, API table) | `Calendar.HeaderCell` components/Calendar/Calendar.tsx:102<br>`RangeCalendar.HeaderCell` components/Calendar/Calendar.tsx:102 | `abmex-ui-v2-calendar-calendarheadercell`<br>`abmex-ui-v2-rangecalendar-calendarheadercell` | covered (2 child) |
| `CalendarCell` | index.d.ts:5 ← `../src/Calendar` | Calendar (anatomy, API table); RangeCalendar (anatomy, API table) | `Calendar.Cell` components/Calendar/Calendar.tsx:104<br>`RangeCalendar.Cell` components/Calendar/Calendar.tsx:104 | `abmex-ui-v2-calendar-calendarcell`<br>`abmex-ui-v2-rangecalendar-calendarcell` | covered (2 child) |
| `RangeCalendar` | index.d.ts:5 ← `../src/Calendar` | DateRangePicker (anatomy); RangeCalendar (anatomy, API table) | `RangeCalendar` components/RangeCalendar/RangeCalendar.tsx:45<br>`DateRangePicker.RangeCalendar` components/DateRangePicker/DateRangePicker.tsx:66 | `abmex-ui-v2-rangecalendar`<br>`abmex-ui-v2-daterangepicker-rangecalendar` | covered (root + 1 child) |
| `CalendarMonthPicker` | index.d.ts:5 ← `../src/Calendar` | Calendar (anatomy, API table); RangeCalendar (anatomy, API table) | `Calendar.MonthPicker` components/Calendar/Calendar.tsx:139<br>`RangeCalendar.MonthPicker` components/Calendar/Calendar.tsx:139 | `abmex-ui-v2-calendar-calendarmonthpicker`<br>`abmex-ui-v2-rangecalendar-calendarmonthpicker` | covered (2 child) |
| `CalendarYearPicker` | index.d.ts:5 ← `../src/Calendar` | Calendar (anatomy, API table); RangeCalendar (anatomy, API table) | `Calendar.YearPicker` components/Calendar/Calendar.tsx:143<br>`RangeCalendar.YearPicker` components/Calendar/Calendar.tsx:143 | `abmex-ui-v2-calendar-calendaryearpicker`<br>`abmex-ui-v2-rangecalendar-calendaryearpicker` | covered (2 child) |
| `CalendarHeading` | index.d.ts:5 ← `../src/Calendar` | Calendar (anatomy, API table); RangeCalendar (anatomy, API table) | `Calendar.Heading` components/Calendar/Calendar.tsx:147<br>`RangeCalendar.Heading` components/Calendar/Calendar.tsx:147 | `abmex-ui-v2-calendar-calendarheading`<br>`abmex-ui-v2-rangecalendar-calendarheading` | covered (2 child) |
| `Checkbox` | index.d.ts:6 ← `../src/Checkbox` | GridList (anatomy); Table (anatomy); Tree (anatomy) | `Checkbox` components/Checkbox/Checkbox.tsx:139 | `abmex-ui-v2-checkbox` | covered (root) |
| `CheckboxGroup` | index.d.ts:6 ← `../src/Checkbox` | CheckboxGroup (anatomy, API table) | `CheckboxGroup` components/CheckboxGroup/CheckboxGroup.tsx:52 | `abmex-ui-v2-checkboxgroup` | covered (root) |
| `CheckboxField` | index.d.ts:6 ← `../src/Checkbox` | Checkbox (anatomy, API table); CheckboxGroup (anatomy) | `Checkbox.Field` components/Checkbox/Checkbox.tsx:112 | `abmex-ui-v2-checkbox-checkboxfield` | covered (1 child) |
| `CheckboxButton` | index.d.ts:6 ← `../src/Checkbox` | Checkbox (anatomy, API table) | `Checkbox.Button` components/Checkbox/Checkbox.tsx:121 | `abmex-ui-v2-checkbox-checkboxbutton` | covered (1 child) |
| `ColorArea` | index.d.ts:7 ← `../src/ColorArea` | ColorArea (anatomy, API table) | `ColorArea` components/ColorArea/ColorArea.tsx:26 | `abmex-ui-v2-colorarea` | covered (root) |
| `ColorField` | index.d.ts:8 ← `../src/ColorField` | ColorField (anatomy, API table) | `ColorField` components/ColorField/ColorField.tsx:49 | `abmex-ui-v2-colorfield` | covered (root) |
| `ColorPicker` | index.d.ts:9 ← `../src/ColorPicker` | in no anatomy block or API table | `ColorPicker` components/ColorPicker/index.ts:5 (RAC's, re-exported unchanged) | `abmex-ui-v2-colorpicker` | covered (root) |
| `ColorSlider` | index.d.ts:10 ← `../src/ColorSlider` | ColorSlider (anatomy, API table) | `ColorSlider` components/ColorSlider/ColorSlider.tsx:61 | `abmex-ui-v2-colorslider` | covered (root) |
| `ColorSwatch` | index.d.ts:11 ← `../src/ColorSwatch` | ColorSwatchPicker (anatomy) | `ColorSwatch` components/ColorSwatch/ColorSwatch.tsx:26 | `abmex-ui-v2-colorswatch` | covered (root) |
| `ColorSwatchPicker` | index.d.ts:12 ← `../src/ColorSwatchPicker` | ColorSwatchPicker (anatomy, API table) | `ColorSwatchPicker` components/ColorSwatchPicker/ColorSwatchPicker.tsx:56 | `abmex-ui-v2-colorswatchpicker` | covered (root) |
| `ColorSwatchPickerItem` | index.d.ts:12 ← `../src/ColorSwatchPicker` | ColorSwatchPicker (anatomy, API table) | `ColorSwatchPicker.Item` components/ColorSwatchPicker/ColorSwatchPicker.tsx:57 | `abmex-ui-v2-colorswatchpicker-colorswatchpickeritem` | covered (1 child) |
| `ColorThumb` | index.d.ts:13 ← `../src/ColorThumb` | ColorArea (anatomy, API table); ColorSlider (anatomy, API table); ColorWheel (anatomy, API table) | `ColorThumb` components/ColorThumb/ColorThumb.tsx:26 | `abmex-ui-v2-colorthumb` | covered (root) |
| `ColorWheel` | index.d.ts:14 ← `../src/ColorWheel` | ColorWheel (anatomy, API table) | `ColorWheel` components/ColorWheel/ColorWheel.tsx:51 | `abmex-ui-v2-colorwheel` | covered (root) |
| `ColorWheelTrack` | index.d.ts:14 ← `../src/ColorWheel` | ColorWheel (anatomy, API table) | `ColorWheel.Track` components/ColorWheel/ColorWheel.tsx:52 | `abmex-ui-v2-colorwheel-colorwheeltrack` | covered (1 child) |
| `ComboBox` | index.d.ts:15 ← `../src/ComboBox` | ComboBox (anatomy, API table) | `ComboBox` components/ComboBox/ComboBox.tsx:84 | `abmex-ui-v2-combobox` | covered (root) |
| `ComboBoxValue` | index.d.ts:15 ← `../src/ComboBox` | ComboBox (anatomy, API table) | `ComboBox.Value` components/ComboBox/ComboBox.tsx:88 | `abmex-ui-v2-combobox-comboboxvalue` | covered (1 child) |
| `Provider` | index.d.ts:16 ← `../src/utils` | in no anatomy block or API table | none | none | declined: Utility, not a part. RAC's multi-context provider; not exported by ui-v2, which uses it only to describe how RAC props are defaulted (contract.tsx). |
| `DateField` | index.d.ts:17 ← `../src/DateField` | DateField (anatomy, API table) | `DateField` components/DateField/DateField.tsx:66 | `abmex-ui-v2-datefield` | covered (root) |
| `DateInput` | index.d.ts:17 ← `../src/DateField` | DateField (anatomy, API table); DatePicker (anatomy); DateRangePicker (anatomy); TimeField (anatomy, API table) | `DateInput` components/DateInput/DateInput.tsx:59<br>`DateField.Input` components/DateField/DateField.tsx:68<br>`DatePicker.Input` components/DatePicker/DatePicker.tsx:60<br>`TimeField.Input` components/TimeField/TimeField.tsx:46 | `abmex-ui-v2-dateinput`<br>`abmex-ui-v2-datefield-dateinput`<br>`abmex-ui-v2-datepicker-dateinput`<br>`abmex-ui-v2-timefield-dateinput` | covered (root + 3 child) |
| `DateSegment` | index.d.ts:17 ← `../src/DateField` | DateField (anatomy, API table); TimeField (anatomy, API table) | `DateInput.Segment` components/DateInput/DateInput.tsx:60 | `abmex-ui-v2-dateinput-datesegment` | covered (1 child) |
| `TimeField` | index.d.ts:17 ← `../src/DateField` | TimeField (anatomy, API table) | `TimeField` components/TimeField/TimeField.tsx:44 | `abmex-ui-v2-timefield` | covered (root) |
| `DatePicker` | index.d.ts:18 ← `../src/DatePicker` | DatePicker (anatomy, API table) | `DatePicker` components/DatePicker/DatePicker.tsx:57 | `abmex-ui-v2-datepicker` | covered (root) |
| `DateRangePicker` | index.d.ts:18 ← `../src/DatePicker` | DateRangePicker (anatomy, API table) | `DateRangePicker` components/DateRangePicker/DateRangePicker.tsx:58 | `abmex-ui-v2-daterangepicker` | covered (root) |
| `DialogTrigger` | index.d.ts:19 ← `../src/Dialog` | Modal (anatomy, API table); Popover (anatomy, API table) | `DialogTrigger` components/Dialog/Dialog.tsx:15 | `abmex-ui-v2-dialog-dialogtrigger` | covered (1 child) |
| `Dialog` | index.d.ts:19 ← `../src/Dialog` | Modal (anatomy, API table) | `Dialog` components/Dialog/Dialog.tsx:55<br>`DatePicker.Dialog` components/DatePicker/DatePicker.tsx:63<br>`DateRangePicker.Dialog` components/DateRangePicker/DateRangePicker.tsx:65 | `abmex-ui-v2-dialog`<br>`abmex-ui-v2-datepicker-dialog`<br>`abmex-ui-v2-daterangepicker-dialog` | covered (root + 2 child) |
| `Disclosure` | index.d.ts:20 ← `../src/Disclosure` | Disclosure (anatomy, API table); DisclosureGroup (anatomy) | `Disclosure` components/Disclosure/Disclosure.tsx:122 | `abmex-ui-v2-disclosure` | covered (root) |
| `DisclosureGroup` | index.d.ts:20 ← `../src/Disclosure` | DisclosureGroup (anatomy, API table) | `DisclosureGroup` components/DisclosureGroup/DisclosureGroup.tsx:28 | `abmex-ui-v2-disclosuregroup` | covered (root) |
| `DisclosurePanel` | index.d.ts:20 ← `../src/Disclosure` | Disclosure (anatomy, API table) | `Disclosure.Panel` components/Disclosure/Disclosure.tsx:89 | `abmex-ui-v2-disclosure-disclosurepanel` | covered (1 child) |
| `DropZone` | index.d.ts:21 ← `../src/DropZone` | DropZone (anatomy, API table) | `DropZone` components/DropZone/DropZone.tsx:26 | `abmex-ui-v2-dropzone` | covered (root) |
| `FieldError` | index.d.ts:22 ← `../src/FieldError` | Checkbox (anatomy); CheckboxGroup (anatomy); ColorField (anatomy); ComboBox (anatomy); DateField (anatomy); DatePicker (anatomy); DateRangePicker (anatomy); NumberField (anatomy); RadioGroup (anatomy); SearchField (anatomy); Select (anatomy); Switch (anatomy); TextField (anatomy); TimeField (anatomy) | `FieldError` components/FieldError/FieldError.tsx:27<br>`CheckboxGroup.FieldError` components/CheckboxGroup/CheckboxGroup.tsx:59<br>`ColorField.FieldError` components/ColorField/ColorField.tsx:57<br>`ComboBox.FieldError` components/ComboBox/ComboBox.tsx:96<br>`DateField.FieldError` components/DateField/DateField.tsx:49<br>`DatePicker.FieldError` components/DateField/DateField.tsx:49<br>`DateRangePicker.FieldError` components/DateField/DateField.tsx:49<br>`NumberField.FieldError` components/NumberField/NumberField.tsx:87<br>`RadioGroup.FieldError` components/RadioGroup/RadioGroup.tsx:165<br>`SearchField.FieldError` components/SearchField/SearchField.tsx:65<br>`Select.FieldError` components/Select/Select.tsx:121<br>`TextField.FieldError` components/TextField/TextField.tsx:70<br>`TimeField.FieldError` components/DateField/DateField.tsx:49 | `abmex-ui-v2-fielderror`<br>`abmex-ui-v2-checkboxgroup-fielderror`<br>`abmex-ui-v2-colorfield-fielderror`<br>`abmex-ui-v2-combobox-fielderror`<br>`abmex-ui-v2-datefield-fielderror`<br>`abmex-ui-v2-datepicker-fielderror`<br>`abmex-ui-v2-daterangepicker-fielderror`<br>`abmex-ui-v2-numberfield-fielderror`<br>`abmex-ui-v2-radiogroup-fielderror`<br>`abmex-ui-v2-searchfield-fielderror`<br>`abmex-ui-v2-select-fielderror`<br>`abmex-ui-v2-textfield-fielderror`<br>`abmex-ui-v2-timefield-fielderror` | covered (root + 12 child) |
| `FileTrigger` | index.d.ts:23 ← `../src/FileTrigger` | FileTrigger (anatomy, API table) | `FileTrigger` components/FileTrigger/index.ts:4 (RAC's, re-exported unchanged) | `abmex-ui-v2-filetrigger` | covered (root) |
| `Form` | index.d.ts:24 ← `../src/Form` | in no anatomy block or API table | `Form` components/Form/Form.tsx:26 | `abmex-ui-v2-form` | covered (root) |
| `GridListLoadMoreItem` | index.d.ts:25 ← `../src/GridList` | GridList (anatomy, API table) | `GridList.LoadMoreItem` components/GridList/GridList.tsx:85 | `abmex-ui-v2-gridlist-gridlistloadmoreitem` | covered (1 child) |
| `GridList` | index.d.ts:25 ← `../src/GridList` | Autocomplete (anatomy); GridList (anatomy, API table) | `GridList` components/GridList/GridList.tsx:80 | `abmex-ui-v2-gridlist` | covered (root) |
| `GridListItem` | index.d.ts:25 ← `../src/GridList` | GridList (anatomy, API table) | `GridList.Item` components/GridList/GridList.tsx:81 | `abmex-ui-v2-gridlist-gridlistitem` | covered (1 child) |
| `GridListHeader` | index.d.ts:25 ← `../src/GridList` | GridList (API table) | `GridList.Header` components/GridList/GridList.tsx:83 | `abmex-ui-v2-gridlist-gridlistheader` | covered (1 child) |
| `GridListSection` | index.d.ts:25 ← `../src/GridList` | GridList (API table) | `GridList.Section` components/GridList/GridList.tsx:82 | `abmex-ui-v2-gridlist-gridlistsection` | covered (1 child) |
| `Group` | index.d.ts:26 ← `../src/Group` | ComboBox (anatomy); DatePicker (anatomy); DateRangePicker (anatomy); NumberField (anatomy); Toolbar (anatomy) | `Group` components/Group/Group.tsx:26<br>`DatePicker.Group` components/DatePicker/DatePicker.tsx:59<br>`DateRangePicker.Group` components/DateRangePicker/DateRangePicker.tsx:60<br>`NumberField.Group` components/NumberField/NumberField.tsx:78 | `abmex-ui-v2-group`<br>`abmex-ui-v2-datepicker-group`<br>`abmex-ui-v2-daterangepicker-group`<br>`abmex-ui-v2-numberfield-group` | covered (root + 3 child) |
| `Header` | index.d.ts:27 ← `../src/Header` | ListBox (anatomy); Menu (anatomy) | `Header` components/Header/Header.tsx:21 | `abmex-ui-v2-header` | covered (root) |
| `Heading` | index.d.ts:28 ← `../src/Heading` | Disclosure (anatomy); Modal (anatomy); Sheet (anatomy) | `Heading` components/Heading/Heading.tsx:35<br>`Disclosure.Heading` components/Disclosure/Disclosure.tsx:81 | `abmex-ui-v2-heading`<br>`abmex-ui-v2-disclosure-heading` | covered (root + 1 child) |
| `Input` | index.d.ts:29 ← `../src/Input` | ColorField (anatomy); ComboBox (anatomy); NumberField (anatomy); SearchField (anatomy); TextField (anatomy) | `Input` components/Input/Input.tsx:34<br>`ColorField.Input` components/ColorField/ColorField.tsx:51<br>`ComboBox.Input` components/ComboBox/ComboBox.tsx:86<br>`NumberField.Input` components/NumberField/NumberField.tsx:79<br>`SearchField.Input` components/SearchField/SearchField.tsx:58<br>`TextField.Input` components/TextField/TextField.tsx:67 | `abmex-ui-v2-input`<br>`abmex-ui-v2-colorfield-input`<br>`abmex-ui-v2-combobox-input`<br>`abmex-ui-v2-numberfield-input`<br>`abmex-ui-v2-searchfield-input`<br>`abmex-ui-v2-textfield-input` | covered (root + 5 child) |
| `Section` | index.d.ts:30 ← `../src/Collection` | in no anatomy block or API table | none | none | declined: Not exported by ui-v2. RAC's generic collection section; ui-v2 wraps the pattern-specific ListBoxSection, MenuSection, GridListSection and TreeSection as dot parts (CCC-6), each with a child story. |
| `Collection` | index.d.ts:31 ← `react-aria/Collection` | in no anatomy block or API table | `Collection` components/Collection/index.ts:4 (RAC's, re-exported unchanged) | `abmex-ui-v2-collection` | covered (root) |
| `CollectionBuilder` | index.d.ts:32 ← `react-aria/CollectionBuilder` | in no anatomy block or API table | none | none | declined: Internal-only. RAC's collection plumbing for authors of new collection components; not a part of any anatomy and not exported by ui-v2. |
| `Keyboard` | index.d.ts:33 ← `../src/Keyboard` | Menu (anatomy) | `Keyboard` components/Keyboard/Keyboard.tsx:24 | `abmex-ui-v2-keyboard` | covered (root) |
| `Label` | index.d.ts:34 ← `../src/Label` | CheckboxGroup (anatomy); ColorField (anatomy); ColorSlider (anatomy); ComboBox (anatomy); DateField (anatomy); DatePicker (anatomy); DateRangePicker (anatomy); Meter (anatomy); NumberField (anatomy); ProgressBar (anatomy); RadioGroup (anatomy); SearchField (anatomy); Select (anatomy); Slider (anatomy); TagGroup (anatomy); TextField (anatomy); TimeField (anatomy); TokenField (anatomy) | `Label` components/Label/Label.tsx:22<br>`CheckboxGroup.Label` components/CheckboxGroup/CheckboxGroup.tsx:53<br>`ColorField.Label` components/ColorField/ColorField.tsx:50<br>`ColorSlider.Label` components/ColorSlider/ColorSlider.tsx:62<br>`ComboBox.Label` components/ComboBox/ComboBox.tsx:85<br>`DateField.Label` components/DateField/DateField.tsx:43<br>`DatePicker.Label` components/DateField/DateField.tsx:43<br>`DateRangePicker.Label` components/DateField/DateField.tsx:43<br>`Meter.Label` components/Meter/Meter.tsx:89<br>`NumberField.Label` components/NumberField/NumberField.tsx:77<br>`ProgressBar.Label` components/ProgressBar/ProgressBar.tsx:63<br>`RadioGroup.Label` components/RadioGroup/RadioGroup.tsx:156<br>`SearchField.Label` components/SearchField/SearchField.tsx:57<br>`Select.Label` components/Select/Select.tsx:110<br>`Slider.Label` components/Slider/Slider.tsx:82<br>`TagGroup.Label` components/TagGroup/TagGroup.tsx:80<br>`TextField.Label` components/TextField/TextField.tsx:66<br>`TimeField.Label` components/DateField/DateField.tsx:43<br>`TokenField.Label` components/TokenField/TokenField.tsx:71 | `abmex-ui-v2-label`<br>`abmex-ui-v2-checkboxgroup-label`<br>`abmex-ui-v2-colorfield-label`<br>`abmex-ui-v2-colorslider-label`<br>`abmex-ui-v2-combobox-label`<br>`abmex-ui-v2-datefield-label`<br>`abmex-ui-v2-datepicker-label`<br>`abmex-ui-v2-daterangepicker-label`<br>`abmex-ui-v2-meter-label`<br>`abmex-ui-v2-numberfield-label`<br>`abmex-ui-v2-progressbar-label`<br>`abmex-ui-v2-radiogroup-label`<br>`abmex-ui-v2-searchfield-label`<br>`abmex-ui-v2-select-label`<br>`abmex-ui-v2-slider-label`<br>`abmex-ui-v2-taggroup-label`<br>`abmex-ui-v2-textfield-label`<br>`abmex-ui-v2-timefield-label`<br>`abmex-ui-v2-tokenfield-label` | covered (root + 18 child) |
| `Link` | index.d.ts:35 ← `../src/Link` | Breadcrumbs (anatomy); NavigationTree (anatomy); PreviewTrigger (anatomy) | `Link` components/Link/Link.tsx:26 | `abmex-ui-v2-link` | covered (root) |
| `PreviewTrigger` | index.d.ts:36 ← `../src/PreviewTrigger` | PreviewTrigger (anatomy, API table) | `PreviewTrigger` components/Popover/index.ts:5 | `abmex-ui-v2-popover-previewtrigger` | covered (1 child) |
| `ListBoxLoadMoreItem` | index.d.ts:37 ← `../src/ListBox` | ListBox (anatomy, API table) | `ListBox.LoadMoreItem` components/ListBox/ListBox.tsx:84 | `abmex-ui-v2-listbox-listboxloadmoreitem` | covered (1 child) |
| `ListBox` | index.d.ts:37 ← `../src/ListBox` | Autocomplete (anatomy); ComboBox (anatomy); ListBox (anatomy, API table); Select (anatomy) | `ListBox` components/ListBox/ListBox.tsx:80<br>`ComboBox.ListBox` components/ComboBox/ComboBox.tsx:90<br>`Select.ListBox` components/Select/Select.tsx:115 | `abmex-ui-v2-listbox`<br>`abmex-ui-v2-combobox-listbox`<br>`abmex-ui-v2-select-listbox` | covered (root + 2 child) |
| `ListBoxItem` | index.d.ts:37 ← `../src/ListBox` | ListBox (anatomy, API table) | `ListBox.Item` components/ListBox/ListBox.tsx:81 | `abmex-ui-v2-listbox-listboxitem` | covered (1 child) |
| `ListBoxSection` | index.d.ts:37 ← `../src/ListBox` | ListBox (anatomy, API table) | `ListBox.Section` components/ListBox/ListBox.tsx:82 | `abmex-ui-v2-listbox-listboxsection` | covered (1 child) |
| `Menu` | index.d.ts:38 ← `../src/Menu` | Autocomplete (anatomy); Menu (anatomy, API table) | `Menu` components/Menu/Menu.tsx:72 | `abmex-ui-v2-menu` | covered (root) |
| `MenuItem` | index.d.ts:38 ← `../src/Menu` | Menu (anatomy, API table) | `Menu.Item` components/Menu/Menu.tsx:73 | `abmex-ui-v2-menu-menuitem` | covered (1 child) |
| `MenuLoadMoreItem` | index.d.ts:38 ← `../src/Menu` | Menu (anatomy, API table) | `Menu.LoadMoreItem` components/Menu/Menu.tsx:76 | `abmex-ui-v2-menu-menuloadmoreitem` | covered (1 child) |
| `MenuTrigger` | index.d.ts:38 ← `../src/Menu` | Menu (anatomy, API table) | `MenuTrigger` components/Menu/Menu.tsx:23 | `abmex-ui-v2-menu-menutrigger` | covered (1 child) |
| `MenuSection` | index.d.ts:38 ← `../src/Menu` | Menu (anatomy, API table) | `Menu.Section` components/Menu/Menu.tsx:74 | `abmex-ui-v2-menu-menusection` | covered (1 child) |
| `SubmenuTrigger` | index.d.ts:38 ← `../src/Menu` | Menu (anatomy, API table) | `SubmenuTrigger` components/Menu/Menu.tsx:23 | `abmex-ui-v2-menu-submenutrigger` | covered (1 child) |
| `Meter` | index.d.ts:39 ← `../src/Meter` | Meter (anatomy, API table) | `Meter` components/Meter/Meter.tsx:88 | `abmex-ui-v2-meter` | covered (root) |
| `Modal` | index.d.ts:40 ← `../src/Modal` | Modal (anatomy, API table) | `Modal` components/Modal/Modal.tsx:43 | `abmex-ui-v2-modal` | covered (root) |
| `ModalOverlay` | index.d.ts:40 ← `../src/Modal` | Modal (anatomy, API table) | none | none | declined: Internal part. The ABMEX Modal renders it itself and configures it through slotProps.overlay (OD-2; Modal.tsx); consumers never write it, so it is not a dot part and has no story of its own. |
| `NumberField` | index.d.ts:41 ← `../src/NumberField` | NumberField (anatomy, API table); Slider (anatomy) | `NumberField` components/NumberField/NumberField.tsx:76 | `abmex-ui-v2-numberfield` | covered (root) |
| `OverlayArrow` | index.d.ts:42 ← `../src/OverlayArrow` | Popover (anatomy, API table); Tooltip (anatomy, API table) | `Popover.Arrow` components/Popover/Popover.tsx:66<br>`Tooltip.Arrow` components/Tooltip/Tooltip.tsx:70 | `abmex-ui-v2-popover-overlayarrow`<br>`abmex-ui-v2-tooltip-overlayarrow` | covered (2 child) |
| `Popover` | index.d.ts:43 ← `../src/Popover` | ComboBox (anatomy); DatePicker (anatomy); DateRangePicker (anatomy); Menu (anatomy); Popover (anatomy, API table); PreviewTrigger (anatomy); Select (anatomy) | `Popover` components/Popover/Popover.tsx:65<br>`ComboBox.Popover` components/ComboBox/ComboBox.tsx:89<br>`DatePicker.Popover` components/DatePicker/DatePicker.tsx:62<br>`DateRangePicker.Popover` components/DateRangePicker/DateRangePicker.tsx:64<br>`Select.Popover` components/Select/Select.tsx:114 | `abmex-ui-v2-popover`<br>`abmex-ui-v2-combobox-popover`<br>`abmex-ui-v2-datepicker-popover`<br>`abmex-ui-v2-daterangepicker-popover`<br>`abmex-ui-v2-select-popover` | covered (root + 4 child) |
| `ProgressBar` | index.d.ts:44 ← `../src/ProgressBar` | ProgressBar (anatomy, API table) | `ProgressBar` components/ProgressBar/ProgressBar.tsx:62 | `abmex-ui-v2-progressbar` | covered (root) |
| `RadioGroup` | index.d.ts:45 ← `../src/RadioGroup` | RadioGroup (anatomy, API table) | `RadioGroup` components/RadioGroup/RadioGroup.tsx:155 | `abmex-ui-v2-radiogroup` | covered (root) |
| `Radio` | index.d.ts:45 ← `../src/RadioGroup` | in no anatomy block or API table | `RadioGroup.Radio` components/RadioGroup/RadioGroup.tsx:157 | `abmex-ui-v2-radiogroup-radio` | covered (1 child) |
| `RadioField` | index.d.ts:45 ← `../src/RadioGroup` | RadioGroup (anatomy, API table) | `RadioGroup.RadioField` components/RadioGroup/RadioGroup.tsx:158 | `abmex-ui-v2-radiogroup-radiofield` | covered (1 child) |
| `RadioButton` | index.d.ts:45 ← `../src/RadioGroup` | RadioGroup (anatomy, API table) | `RadioGroup.RadioButton` components/RadioGroup/RadioGroup.tsx:159 | `abmex-ui-v2-radiogroup-radiobutton` | covered (1 child) |
| `SearchField` | index.d.ts:46 ← `../src/SearchField` | Autocomplete (anatomy); SearchField (anatomy, API table) | `SearchField` components/SearchField/SearchField.tsx:56 | `abmex-ui-v2-searchfield` | covered (root) |
| `Select` | index.d.ts:47 ← `../src/Select` | Select (anatomy, API table); Toolbar (anatomy) | `Select` components/Select/Select.tsx:109 | `abmex-ui-v2-select` | covered (root) |
| `SelectValue` | index.d.ts:47 ← `../src/Select` | Select (anatomy, API table) | `Select.Value` components/Select/Select.tsx:112 | `abmex-ui-v2-select-selectvalue` | covered (1 child) |
| `SelectionIndicator` | index.d.ts:48 ← `../src/SelectionIndicator` | GridList (anatomy); ListBox (anatomy); Menu (anatomy); RadioGroup (anatomy); Table (anatomy); Tabs (anatomy); TagGroup (anatomy); ToggleButtonGroup (anatomy); Tree (anatomy) | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (root) |
| `Separator` | index.d.ts:49 ← `../src/Separator` | Menu (anatomy); Toolbar (anatomy) | `Separator` components/Separator/Separator.tsx:29 | `abmex-ui-v2-separator` | covered (root) |
| `SharedElementTransition` | index.d.ts:50 ← `../src/SharedElementTransition` | in no anatomy block or API table | `SharedElementTransition` components/SharedElementTransition/index.ts:6 (RAC's, re-exported unchanged) | `abmex-ui-v2-sharedelementtransition` | covered (root) |
| `SharedElement` | index.d.ts:50 ← `../src/SharedElementTransition` | in no anatomy block or API table | `SharedElement` components/SharedElementTransition/index.ts:6 (RAC's, re-exported unchanged) | `abmex-ui-v2-sharedelementtransition-sharedelement` | covered (1 child) |
| `SheetTrigger` | index.d.ts:51 ← `../src/Sheet` | Sheet (anatomy, API table) | `SheetTrigger` components/Sheet/Sheet.tsx:24 | `abmex-ui-v2-sheet-sheettrigger` | covered (1 child) |
| `SheetOverlay` | index.d.ts:51 ← `../src/Sheet` | Sheet (anatomy, API table) | none | none | declined: Internal part. The ABMEX Sheet renders it itself (OD-2; Sheet.tsx, class abmex-Sheet-Overlay); consumers never write it, so it is not a dot part and has no story of its own. |
| `Sheet` | index.d.ts:51 ← `../src/Sheet` | Sheet (anatomy, API table) | `Sheet` components/Sheet/Sheet.tsx:101 | `abmex-ui-v2-sheet` | covered (root) |
| `SheetBackdrop` | index.d.ts:51 ← `../src/Sheet` | Sheet (anatomy, API table) | none | none | declined: Internal part. The ABMEX Sheet renders it itself (OD-2; Sheet.tsx, class abmex-Sheet-Backdrop); consumers never write it, so it is not a dot part and has no story of its own. |
| `SheetContent` | index.d.ts:51 ← `../src/Sheet` | Sheet (anatomy, API table) | `Sheet.Content` components/Sheet/Sheet.tsx:102 | `abmex-ui-v2-sheet-sheetcontent` | covered (1 child) |
| `Slider` | index.d.ts:52 ← `../src/Slider` | Slider (anatomy, API table) | `Slider` components/Slider/Slider.tsx:81 | `abmex-ui-v2-slider` | covered (root) |
| `SliderOutput` | index.d.ts:52 ← `../src/Slider` | ColorSlider (anatomy); Slider (anatomy, API table) | `ColorSlider.Output` components/ColorSlider/ColorSlider.tsx:63<br>`Slider.Output` components/Slider/Slider.tsx:83 | `abmex-ui-v2-colorslider-slideroutput`<br>`abmex-ui-v2-slider-slideroutput` | covered (2 child) |
| `SliderTrack` | index.d.ts:52 ← `../src/Slider` | ColorSlider (anatomy); Slider (anatomy, API table) | `ColorSlider.Track` components/ColorSlider/ColorSlider.tsx:64<br>`Slider.Track` components/Slider/Slider.tsx:84 | `abmex-ui-v2-colorslider-slidertrack`<br>`abmex-ui-v2-slider-slidertrack` | covered (2 child) |
| `SliderThumb` | index.d.ts:52 ← `../src/Slider` | Slider (anatomy, API table) | `Slider.Thumb` components/Slider/Slider.tsx:86 | `abmex-ui-v2-slider-sliderthumb` | covered (1 child) |
| `SliderFill` | index.d.ts:52 ← `../src/Slider` | Slider (anatomy, API table) | `Slider.Fill` components/Slider/Slider.tsx:85 | `abmex-ui-v2-slider-sliderfill` | covered (1 child) |
| `ProgressList` | index.d.ts:53 ← `../src/ProgressList` | ProgressList (anatomy, API table) | `ProgressList` components/ProgressList/ProgressList.tsx:60 | `abmex-ui-v2-progresslist` | covered (root) |
| `ProgressListItem` | index.d.ts:53 ← `../src/ProgressList` | ProgressList (anatomy, API table) | `ProgressList.Item` components/ProgressList/ProgressList.tsx:61 | `abmex-ui-v2-progresslist-progresslistitem` | covered (1 child) |
| `ProgressListItemContent` | index.d.ts:53 ← `../src/ProgressList` | ProgressList (anatomy, API table) | `ProgressList.ItemContent` components/ProgressList/ProgressList.tsx:62 | `abmex-ui-v2-progresslist-progresslistitemcontent` | covered (1 child) |
| `Switch` | index.d.ts:54 ← `../src/Switch` | in no anatomy block or API table | `Switch` components/Switch/Switch.tsx:144 | `abmex-ui-v2-switch` | covered (root) |
| `SwitchField` | index.d.ts:54 ← `../src/Switch` | Switch (anatomy, API table) | `Switch.Field` components/Switch/Switch.tsx:117 | `abmex-ui-v2-switch-switchfield` | covered (1 child) |
| `SwitchButton` | index.d.ts:54 ← `../src/Switch` | Switch (anatomy, API table) | `Switch.Button` components/Switch/Switch.tsx:126 | `abmex-ui-v2-switch-switchbutton` | covered (1 child) |
| `TableLoadMoreItem` | index.d.ts:55 ← `../src/Table` | Table (anatomy, API table) | `Table.LoadMoreItem` components/Table/Table.tsx:117 | `abmex-ui-v2-table-tableloadmoreitem` | covered (1 child) |
| `Table` | index.d.ts:55 ← `../src/Table` | Autocomplete (anatomy); Table (anatomy, API table) | `Table` components/Table/Table.tsx:108 | `abmex-ui-v2-table` | covered (root) |
| `Row` | index.d.ts:55 ← `../src/Table` | Table (anatomy, API table) | `Table.Row` components/Table/Table.tsx:113 | `abmex-ui-v2-table-row` | covered (1 child) |
| `Cell` | index.d.ts:55 ← `../src/Table` | Table (anatomy, API table) | `Table.Cell` components/Table/Table.tsx:114 | `abmex-ui-v2-table-cell` | covered (1 child) |
| `Column` | index.d.ts:55 ← `../src/Table` | Table (anatomy, API table) | `Table.Column` components/Table/Table.tsx:110 | `abmex-ui-v2-table-column` | covered (1 child) |
| `ColumnResizer` | index.d.ts:55 ← `../src/Table` | Table (anatomy, API table) | `Table.ColumnResizer` components/Table/Table.tsx:111 | `abmex-ui-v2-table-columnresizer` | covered (1 child) |
| `TableHeader` | index.d.ts:55 ← `../src/Table` | Table (anatomy, API table) | `Table.Header` components/Table/Table.tsx:109 | `abmex-ui-v2-table-tableheader` | covered (1 child) |
| `TableBody` | index.d.ts:55 ← `../src/Table` | Table (anatomy, API table) | `Table.Body` components/Table/Table.tsx:112 | `abmex-ui-v2-table-tablebody` | covered (1 child) |
| `ResizableTableContainer` | index.d.ts:55 ← `../src/Table` | Table (anatomy, API table) | `ResizableTableContainer` components/ResizableTableContainer/ResizableTableContainer.tsx:27 | `abmex-ui-v2-resizabletablecontainer` | covered (root) |
| `TableFooter` | index.d.ts:55 ← `../src/Table` | Table (anatomy, API table) | `Table.Footer` components/Table/Table.tsx:115 | `abmex-ui-v2-table-tablefooter` | covered (1 child) |
| `TableLayout` | index.d.ts:56 ← `../src/TableLayout` | Virtualizer (API table) | `TableLayout` components/Virtualizer/index.ts:5 (RAC's, re-exported unchanged) | `abmex-ui-v2-virtualizer-tablelayout` | covered (1 child) |
| `Tabs` | index.d.ts:57 ← `../src/Tabs` | Tabs (anatomy, API table) | `Tabs` components/Tabs/Tabs.tsx:79 | `abmex-ui-v2-tabs` | covered (root) |
| `TabList` | index.d.ts:57 ← `../src/Tabs` | Tabs (anatomy, API table) | `Tabs.List` components/Tabs/Tabs.tsx:81 | `abmex-ui-v2-tabs-tablist` | covered (1 child) |
| `TabPanels` | index.d.ts:57 ← `../src/Tabs` | Tabs (anatomy, API table) | `Tabs.Panels` components/Tabs/Tabs.tsx:83 | `abmex-ui-v2-tabs-tabpanels` | covered (1 child) |
| `TabPanel` | index.d.ts:57 ← `../src/Tabs` | Tabs (anatomy, API table) | `Tabs.Panel` components/Tabs/Tabs.tsx:84 | `abmex-ui-v2-tabs-tabpanel` | covered (1 child) |
| `Tab` | index.d.ts:57 ← `../src/Tabs` | Tabs (anatomy, API table) | `Tabs.Tab` components/Tabs/Tabs.tsx:82 | `abmex-ui-v2-tabs-tab` | covered (1 child) |
| `TagGroup` | index.d.ts:58 ← `../src/TagGroup` | Autocomplete (anatomy); TagGroup (anatomy, API table) | `TagGroup` components/TagGroup/TagGroup.tsx:79 | `abmex-ui-v2-taggroup` | covered (root) |
| `TagList` | index.d.ts:58 ← `../src/TagGroup` | TagGroup (anatomy, API table) | `TagGroup.List` components/TagGroup/TagGroup.tsx:81 | `abmex-ui-v2-taggroup-taglist` | covered (1 child) |
| `Tag` | index.d.ts:58 ← `../src/TagGroup` | TagGroup (anatomy, API table) | `TagGroup.Tag` components/TagGroup/TagGroup.tsx:82 | `abmex-ui-v2-taggroup-tag` | covered (1 child) |
| `Text` | index.d.ts:59 ← `../src/Text` | Calendar (anatomy); Checkbox (anatomy); CheckboxGroup (anatomy); ColorField (anatomy); ComboBox (anatomy); DateField (anatomy); DatePicker (anatomy); DateRangePicker (anatomy); DropZone (anatomy); ListBox (anatomy); Menu (anatomy); Modal (anatomy); NumberField (anatomy); RadioGroup (anatomy); RangeCalendar (anatomy); SearchField (anatomy); Select (anatomy); Sheet (anatomy); Switch (anatomy); TagGroup (anatomy); TextField (anatomy); TimeField (anatomy); Toast (anatomy); TokenField (anatomy); Tree (anatomy) | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | covered (root) |
| `TextArea` | index.d.ts:60 ← `../src/TextArea` | TextField (anatomy) | `TextArea` components/TextArea/TextArea.tsx:29<br>`TextField.TextArea` components/TextField/TextField.tsx:68 | `abmex-ui-v2-textarea`<br>`abmex-ui-v2-textfield-textarea` | covered (root + 1 child) |
| `TextField` | index.d.ts:61 ← `../src/TextField` | Autocomplete (anatomy); TextField (anatomy, API table) | `TextField` components/TextField/TextField.tsx:65 | `abmex-ui-v2-textfield` | covered (root) |
| `TokenField` | index.d.ts:62 ← `../src/TokenField` | TokenField (anatomy, API table) | `TokenField` components/TokenField/TokenField.tsx:70 | `abmex-ui-v2-tokenfield` | covered (root) |
| `TokenInput` | index.d.ts:62 ← `../src/TokenField` | TokenField (anatomy, API table) | `TokenField.Input` components/TokenField/TokenField.tsx:72 | `abmex-ui-v2-tokenfield-tokeninput` | covered (1 child) |
| `Token` | index.d.ts:62 ← `../src/TokenField` | TokenField (anatomy, API table) | `TokenField.Token` components/TokenField/TokenField.tsx:73 | `abmex-ui-v2-tokenfield-token` | covered (1 child) |
| `TokenFieldValue` | index.d.ts:63 ← `react-stately/useTokenFieldState` | TokenField (API table) | none | none | declined: Not a component: the class that models a TokenField's value (docs: TokenField, API, TokenFieldValue). |
| `UNSTABLE_Toast` | index.d.ts:64 ← `../src/Toast` | Toast (anatomy, API table) | `Toast` experimental/Toast/Toast.tsx:161 | `abmex-ui-v2-experimental-toast` | covered (root) |
| `UNSTABLE_ToastList` | index.d.ts:64 ← `../src/Toast` | in no anatomy block or API table | `ToastRegion.List` experimental/Toast/Toast.tsx:134 | `abmex-ui-v2-experimental-toast-toastlist` | covered (1 child) |
| `UNSTABLE_ToastRegion` | index.d.ts:64 ← `../src/Toast` | Toast (anatomy, API table) | `ToastRegion` experimental/Toast/Toast.tsx:134 | `abmex-ui-v2-experimental-toast-toastregion` | covered (1 child) |
| `UNSTABLE_ToastContent` | index.d.ts:64 ← `../src/Toast` | Toast (anatomy, API table) | `Toast.Content` experimental/Toast/Toast.tsx:162 | `abmex-ui-v2-experimental-toast-toastcontent` | covered (1 child) |
| `ToggleButton` | index.d.ts:65 ← `../src/ToggleButton` | ToggleButtonGroup (anatomy); Toolbar (anatomy) | `ToggleButton` components/ToggleButton/ToggleButton.tsx:32 | `abmex-ui-v2-togglebutton` | covered (root) |
| `ToggleButtonGroup` | index.d.ts:66 ← `../src/ToggleButtonGroup` | ToggleButtonGroup (anatomy, API table); Toolbar (anatomy) | `ToggleButtonGroup` components/ToggleButtonGroup/ToggleButtonGroup.tsx:26 | `abmex-ui-v2-togglebuttongroup` | covered (root) |
| `Toolbar` | index.d.ts:67 ← `../src/Toolbar` | Toolbar (anatomy, API table) | `Toolbar` components/Toolbar/Toolbar.tsx:26 | `abmex-ui-v2-toolbar` | covered (root) |
| `TooltipTrigger` | index.d.ts:68 ← `../src/Tooltip` | Tooltip (anatomy, API table) | `TooltipTrigger` components/Tooltip/Tooltip.tsx:12 | `abmex-ui-v2-tooltip-tooltiptrigger` | covered (1 child) |
| `Tooltip` | index.d.ts:68 ← `../src/Tooltip` | Tooltip (anatomy, API table) | `Tooltip` components/Tooltip/Tooltip.tsx:69 | `abmex-ui-v2-tooltip` | covered (root) |
| `NavigationTree` | index.d.ts:69 ← `../src/NavigationTree` | NavigationTree (anatomy, API table) | `NavigationTree` components/NavigationTree/NavigationTree.tsx:66 | `abmex-ui-v2-navigationtree` | covered (root) |
| `NavigationTreeItem` | index.d.ts:69 ← `../src/NavigationTree` | NavigationTree (anatomy, API table) | `NavigationTree.Item` components/NavigationTree/NavigationTree.tsx:67 | `abmex-ui-v2-navigationtree-navigationtreeitem` | covered (1 child) |
| `NavigationTreeItemContent` | index.d.ts:69 ← `../src/NavigationTree` | NavigationTree (anatomy, API table) | `NavigationTree.ItemContent` components/NavigationTree/NavigationTree.tsx:69 | `abmex-ui-v2-navigationtree-navigationtreeitemcontent` | covered (1 child) |
| `NavigationTreeSection` | index.d.ts:69 ← `../src/NavigationTree` | NavigationTree (anatomy, API table) | `NavigationTree.Section` components/NavigationTree/NavigationTree.tsx:70 | `abmex-ui-v2-navigationtree-navigationtreesection` | covered (1 child) |
| `NavigationTreeHeader` | index.d.ts:69 ← `../src/NavigationTree` | NavigationTree (anatomy, API table) | `NavigationTree.Header` components/NavigationTree/NavigationTree.tsx:71 | `abmex-ui-v2-navigationtree-navigationtreeheader` | covered (1 child) |
| `TreeLoadMoreItem` | index.d.ts:70 ← `../src/Tree` | Tree (anatomy, API table) | `Tree.LoadMoreItem` components/Tree/Tree.tsx:100 | `abmex-ui-v2-tree-treeloadmoreitem` | covered (1 child) |
| `Tree` | index.d.ts:70 ← `../src/Tree` | Tree (anatomy, API table) | `Tree` components/Tree/Tree.tsx:88 | `abmex-ui-v2-tree` | covered (root) |
| `TreeItem` | index.d.ts:70 ← `../src/Tree` | Tree (anatomy, API table) | `Tree.Item` components/Tree/Tree.tsx:89 | `abmex-ui-v2-tree-treeitem` | covered (1 child) |
| `TreeItemContent` | index.d.ts:70 ← `../src/Tree` | Tree (anatomy, API table) | `Tree.ItemContent` components/Tree/Tree.tsx:91 | `abmex-ui-v2-tree-treeitemcontent` | covered (1 child) |
| `TreeHeader` | index.d.ts:70 ← `../src/Tree` | Tree (anatomy, API table) | `Tree.Header` components/Tree/Tree.tsx:98 | `abmex-ui-v2-tree-treeheader` | covered (1 child) |
| `TreeSection` | index.d.ts:70 ← `../src/Tree` | Tree (anatomy, API table) | `Tree.Section` components/Tree/Tree.tsx:97 | `abmex-ui-v2-tree-treesection` | covered (1 child) |
| `Wizard` | index.d.ts:71 ← `../src/Wizard` | Wizard (anatomy, API table) | `Wizard` components/Wizard/Wizard.tsx:85 | `abmex-ui-v2-wizard` | covered (root) |
| `WizardStepList` | index.d.ts:71 ← `../src/Wizard` | Wizard (anatomy, API table) | `Wizard.StepList` components/Wizard/Wizard.tsx:86 | `abmex-ui-v2-wizard-wizardsteplist` | covered (1 child) |
| `WizardStep` | index.d.ts:71 ← `../src/Wizard` | Wizard (anatomy, API table) | `Wizard.Step` components/Wizard/Wizard.tsx:87 | `abmex-ui-v2-wizard-wizardstep` | covered (1 child) |
| `WizardPanels` | index.d.ts:71 ← `../src/Wizard` | Wizard (anatomy, API table) | `Wizard.Panels` components/Wizard/Wizard.tsx:88 | `abmex-ui-v2-wizard-wizardpanels` | covered (1 child) |
| `WizardPanel` | index.d.ts:71 ← `../src/Wizard` | Wizard (anatomy, API table) | `Wizard.Panel` components/Wizard/Wizard.tsx:89 | `abmex-ui-v2-wizard-wizardpanel` | covered (1 child) |
| `DropIndicator` | index.d.ts:74 ← `../src/useDragAndDrop` | in no anatomy block or API table | `GridList.DropIndicator` components/GridList/GridList.tsx:87<br>`ListBox.DropIndicator` components/ListBox/ListBox.tsx:86<br>`Table.DropIndicator` components/Table/Table.tsx:119<br>`Tree.DropIndicator` components/Tree/Tree.tsx:102 | `abmex-ui-v2-gridlist-dropindicator`<br>`abmex-ui-v2-listbox-dropindicator`<br>`abmex-ui-v2-table-dropindicator`<br>`abmex-ui-v2-tree-dropindicator` | covered (4 child) |
| `Virtualizer` | index.d.ts:75 ← `../src/Virtualizer` | Virtualizer (API table) | `Virtualizer` components/Virtualizer/index.ts:5 (RAC's, re-exported unchanged) | `abmex-ui-v2-virtualizer` | covered (root) |
| `SSRProvider` | index.d.ts:76 ← `react-aria/SSRProvider` | SSRProvider (API table) | none | none | declined: Provider, not a part. Renders no element and is not exported by ui-v2; it has its own React Aria docs page. |
| `RouterProvider` | index.d.ts:77 ← `react-aria/private/utils/openLink` | in no anatomy block or API table | none | none | declined: Provider, not a part. Renders no element; ui-v2 names it as the routing mechanism (contract section 13) and does not re-export it. |
| `I18nProvider` | index.d.ts:78 ← `react-aria/I18nProvider` | I18nProvider (API table) | `I18nProvider` components/I18nProvider/index.ts:5 (RAC's, re-exported unchanged) | `abmex-ui-v2-i18nprovider` | covered (root) |
| `Pressable` | index.d.ts:80 ← `react-aria/Pressable` | in no anatomy block or API table | `Pressable` components/Pressable/index.ts:4 (RAC's, re-exported unchanged) | `abmex-ui-v2-pressable` | covered (root) |
| `Focusable` | index.d.ts:81 ← `react-aria/Focusable` | PreviewTrigger (anatomy) | `Focusable` components/Focusable/index.ts:4 (RAC's, re-exported unchanged) | `abmex-ui-v2-focusable` | covered (root) |
| `VisuallyHidden` | index.d.ts:82 ← `react-aria/VisuallyHidden` | VisuallyHidden (API table) | `VisuallyHidden` components/VisuallyHidden/index.ts:3 (RAC's, re-exported unchanged) | `abmex-ui-v2-visuallyhidden` | covered (root) |
| `UNSTABLE_ToastQueue` | index.d.ts:86 ← `react-stately/useToastState` | Toast (API table) | none | none | declined: Not a component: the toast queue class. ui-v2 re-exports it as ToastQueue from the experimental Toast entry, and the Toast stories drive it. |
| `ListLayout` | index.d.ts:90 ← `react-stately/useVirtualizerState` | Virtualizer (API table) | `ListLayout` components/Virtualizer/index.ts:5 (RAC's, re-exported unchanged) | `abmex-ui-v2-virtualizer-listlayout` | covered (1 child) |
| `WaterfallLayout` | index.d.ts:90 ← `react-stately/useVirtualizerState` | Virtualizer (API table) | `WaterfallLayout` components/Virtualizer/index.ts:5 (RAC's, re-exported unchanged) | `abmex-ui-v2-virtualizer-waterfalllayout` | covered (1 child) |
| `Layout` | index.d.ts:90 ← `react-stately/useVirtualizerState` | in no anatomy block or API table | none | none | declined: Not a component: the Virtualizer layout base class (react-stately); not exported by ui-v2. |
| `LayoutInfo` | index.d.ts:90 ← `react-stately/useVirtualizerState` | in no anatomy block or API table | none | none | declined: Not a component: a Virtualizer geometry class (react-stately); not exported by ui-v2. |
| `Size` | index.d.ts:90 ← `react-stately/useVirtualizerState` | in no anatomy block or API table | none | none | declined: Not a component: a Virtualizer geometry class (react-stately); not exported by ui-v2. |
| `Rect` | index.d.ts:90 ← `react-stately/useVirtualizerState` | in no anatomy block or API table | none | none | declined: Not a component: a Virtualizer geometry class (react-stately); not exported by ui-v2. |
| `Point` | index.d.ts:90 ← `react-stately/useVirtualizerState` | in no anatomy block or API table | none | none | declined: Not a component: a Virtualizer geometry class (react-stately); not exported by ui-v2. |
| `GridLayout` | index.d.ts:91 ← `../src/GridLayout` | Virtualizer (API table) | `GridLayout` components/Virtualizer/index.ts:5 (RAC's, re-exported unchanged) | `abmex-ui-v2-virtualizer-gridlayout` | covered (1 child) |

## 2. Every element of every docs anatomy

One row per element of each page's anatomy block, slots included. An element RAC routes through a slot is a child entry named for the slot (contract section 5, part names).

| Docs page | Anatomy element | ui-v2 part (file:line) | Storybook id (docs-list) | Status |
|---|---|---|---|---|
| Autocomplete | `<Autocomplete>` | `Autocomplete` components/Autocomplete/index.ts:6 | `abmex-ui-v2-autocomplete` | covered (root) |
| Autocomplete | `<SearchField>` | `SearchField` components/SearchField/SearchField.tsx:56 | `abmex-ui-v2-searchfield` | covered (standalone root, CCC-6) |
| Autocomplete | `<TextField>` | `TextField` components/TextField/TextField.tsx:65 | `abmex-ui-v2-textfield` | covered (standalone root, CCC-6) |
| Autocomplete | `<Menu>` | `Menu` components/Menu/Menu.tsx:72 | `abmex-ui-v2-menu` | covered (standalone root, CCC-6) |
| Autocomplete | `<ListBox>` | `ListBox` components/ListBox/ListBox.tsx:80 | `abmex-ui-v2-listbox` | covered (standalone root, CCC-6) |
| Autocomplete | `<TagGroup>` | `TagGroup` components/TagGroup/TagGroup.tsx:79 | `abmex-ui-v2-taggroup` | covered (standalone root, CCC-6) |
| Autocomplete | `<GridList>` | `GridList` components/GridList/GridList.tsx:80 | `abmex-ui-v2-gridlist` | covered (standalone root, CCC-6) |
| Autocomplete | `<Table>` | `Table` components/Table/Table.tsx:108 | `abmex-ui-v2-table` | covered (standalone root, CCC-6) |
| Breadcrumbs | `<Breadcrumbs>` | `Breadcrumbs` components/Breadcrumbs/Breadcrumbs.tsx:55 | `abmex-ui-v2-breadcrumbs` | covered (root) |
| Breadcrumbs | `<Breadcrumb>` | `Breadcrumbs.Item` components/Breadcrumbs/Breadcrumbs.tsx:56 | `abmex-ui-v2-breadcrumbs-breadcrumb` | covered (child) |
| Breadcrumbs | `<Link>` | `Link` components/Link/Link.tsx:26 | `abmex-ui-v2-link` | covered (standalone root, CCC-6) |
| Calendar | `<Calendar>` | `Calendar` components/Calendar/Calendar.tsx:163 | `abmex-ui-v2-calendar` | covered (root) |
| Calendar | `<CalendarHeading>` | `Calendar.Heading` components/Calendar/Calendar.tsx:147 | `abmex-ui-v2-calendar-calendarheading` | covered (child) |
| Calendar | `<CalendarMonthPicker>` | `Calendar.MonthPicker` components/Calendar/Calendar.tsx:139 | `abmex-ui-v2-calendar-calendarmonthpicker` | covered (child) |
| Calendar | `<CalendarYearPicker>` | `Calendar.YearPicker` components/Calendar/Calendar.tsx:143 | `abmex-ui-v2-calendar-calendaryearpicker` | covered (child) |
| Calendar | `<Button slot="previous">` | `Calendar.Previous` components/Calendar/Calendar.tsx:147 | `abmex-ui-v2-calendar-previous` | covered (child) |
| Calendar | `<Button slot="next">` | `Calendar.Next` components/Calendar/Calendar.tsx:147 | `abmex-ui-v2-calendar-next` | covered (child) |
| Calendar | `<CalendarGrid>` | `Calendar.Grid` components/Calendar/Calendar.tsx:100 | `abmex-ui-v2-calendar-calendargrid` | covered (child) |
| Calendar | `<CalendarGridHeader>` | `Calendar.GridHeader` components/Calendar/Calendar.tsx:101 | `abmex-ui-v2-calendar-calendargridheader` | covered (child) |
| Calendar | `<CalendarHeaderCell>` | `Calendar.HeaderCell` components/Calendar/Calendar.tsx:102 | `abmex-ui-v2-calendar-calendarheadercell` | covered (child) |
| Calendar | `<CalendarGridBody>` | `Calendar.GridBody` components/Calendar/Calendar.tsx:103 | `abmex-ui-v2-calendar-calendargridbody` | covered (child) |
| Calendar | `<CalendarCell>` | `Calendar.Cell` components/Calendar/Calendar.tsx:104 | `abmex-ui-v2-calendar-calendarcell` | covered (child) |
| Calendar | `<Text slot="errorMessage">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="errorMessage"`; Calendar has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Checkbox | `<CheckboxField>` | `Checkbox.Field` components/Checkbox/Checkbox.tsx:112 | `abmex-ui-v2-checkbox-checkboxfield` | covered (child) |
| Checkbox | `<CheckboxButton>` | `Checkbox.Button` components/Checkbox/Checkbox.tsx:121 | `abmex-ui-v2-checkbox-checkboxbutton` | covered (child) |
| Checkbox | `<Text slot="description">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="description"`; Checkbox has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Checkbox | `<FieldError>` | `FieldError` components/FieldError/FieldError.tsx:27 | `abmex-ui-v2-fielderror` | covered (standalone root, CCC-6) |
| CheckboxGroup | `<CheckboxGroup>` | `CheckboxGroup` components/CheckboxGroup/CheckboxGroup.tsx:52 | `abmex-ui-v2-checkboxgroup` | covered (root) |
| CheckboxGroup | `<Label>` | `CheckboxGroup.Label` components/CheckboxGroup/CheckboxGroup.tsx:53 | `abmex-ui-v2-checkboxgroup-label` | covered (child) |
| CheckboxGroup | `<CheckboxField>` | `Checkbox.Field` components/Checkbox/Checkbox.tsx:112 | `abmex-ui-v2-checkbox-checkboxfield` | covered (child of Checkbox) |
| CheckboxGroup | `<Text slot="description">` | `CheckboxGroup.Description` components/CheckboxGroup/CheckboxGroup.tsx:54 | `abmex-ui-v2-checkboxgroup-description` | covered (child) |
| CheckboxGroup | `<FieldError>` | `CheckboxGroup.FieldError` components/CheckboxGroup/CheckboxGroup.tsx:59 | `abmex-ui-v2-checkboxgroup-fielderror` | covered (child) |
| ColorArea | `<ColorArea>` | `ColorArea` components/ColorArea/ColorArea.tsx:26 | `abmex-ui-v2-colorarea` | covered (root) |
| ColorArea | `<ColorThumb>` | `ColorThumb` components/ColorThumb/ColorThumb.tsx:26 | `abmex-ui-v2-colorthumb` | covered (standalone root, CCC-6) |
| ColorField | `<ColorField>` | `ColorField` components/ColorField/ColorField.tsx:49 | `abmex-ui-v2-colorfield` | covered (root) |
| ColorField | `<Label>` | `ColorField.Label` components/ColorField/ColorField.tsx:50 | `abmex-ui-v2-colorfield-label` | covered (child) |
| ColorField | `<Input>` | `ColorField.Input` components/ColorField/ColorField.tsx:51 | `abmex-ui-v2-colorfield-input` | covered (child) |
| ColorField | `<Text slot="description">` | `ColorField.Description` components/ColorField/ColorField.tsx:52 | `abmex-ui-v2-colorfield-description` | covered (child) |
| ColorField | `<FieldError>` | `ColorField.FieldError` components/ColorField/ColorField.tsx:57 | `abmex-ui-v2-colorfield-fielderror` | covered (child) |
| ColorSlider | `<ColorSlider>` | `ColorSlider` components/ColorSlider/ColorSlider.tsx:61 | `abmex-ui-v2-colorslider` | covered (root) |
| ColorSlider | `<Label>` | `ColorSlider.Label` components/ColorSlider/ColorSlider.tsx:62 | `abmex-ui-v2-colorslider-label` | covered (child) |
| ColorSlider | `<SliderOutput>` | `ColorSlider.Output` components/ColorSlider/ColorSlider.tsx:63 | `abmex-ui-v2-colorslider-slideroutput` | covered (child) |
| ColorSlider | `<SliderTrack>` | `ColorSlider.Track` components/ColorSlider/ColorSlider.tsx:64 | `abmex-ui-v2-colorslider-slidertrack` | covered (child) |
| ColorSlider | `<ColorThumb>` | `ColorThumb` components/ColorThumb/ColorThumb.tsx:26 | `abmex-ui-v2-colorthumb` | covered (standalone root, CCC-6) |
| ColorSwatchPicker | `<ColorSwatchPicker>` | `ColorSwatchPicker` components/ColorSwatchPicker/ColorSwatchPicker.tsx:56 | `abmex-ui-v2-colorswatchpicker` | covered (root) |
| ColorSwatchPicker | `<ColorSwatchPickerItem>` | `ColorSwatchPicker.Item` components/ColorSwatchPicker/ColorSwatchPicker.tsx:57 | `abmex-ui-v2-colorswatchpicker-colorswatchpickeritem` | covered (child) |
| ColorSwatchPicker | `<ColorSwatch>` | `ColorSwatch` components/ColorSwatch/ColorSwatch.tsx:26 | `abmex-ui-v2-colorswatch` | covered (standalone root, CCC-6) |
| ColorWheel | `<ColorWheel>` | `ColorWheel` components/ColorWheel/ColorWheel.tsx:51 | `abmex-ui-v2-colorwheel` | covered (root) |
| ColorWheel | `<ColorWheelTrack>` | `ColorWheel.Track` components/ColorWheel/ColorWheel.tsx:52 | `abmex-ui-v2-colorwheel-colorwheeltrack` | covered (child) |
| ColorWheel | `<ColorThumb>` | `ColorThumb` components/ColorThumb/ColorThumb.tsx:26 | `abmex-ui-v2-colorthumb` | covered (standalone root, CCC-6) |
| ComboBox | `<ComboBox>` | `ComboBox` components/ComboBox/ComboBox.tsx:84 | `abmex-ui-v2-combobox` | covered (root) |
| ComboBox | `<Label>` | `ComboBox.Label` components/ComboBox/ComboBox.tsx:85 | `abmex-ui-v2-combobox-label` | covered (child) |
| ComboBox | `<Group>` | `Group` components/Group/Group.tsx:26 | `abmex-ui-v2-group` | covered (standalone root, CCC-6) |
| ComboBox | `<Input>` | `ComboBox.Input` components/ComboBox/ComboBox.tsx:86 | `abmex-ui-v2-combobox-input` | covered (child) |
| ComboBox | `<Button>` | `ComboBox.Button` components/ComboBox/ComboBox.tsx:87 | `abmex-ui-v2-combobox-button` | covered (child) |
| ComboBox | `<ComboBoxValue>` | `ComboBox.Value` components/ComboBox/ComboBox.tsx:88 | `abmex-ui-v2-combobox-comboboxvalue` | covered (child) |
| ComboBox | `<Text slot="description">` | `ComboBox.Description` components/ComboBox/ComboBox.tsx:91 | `abmex-ui-v2-combobox-description` | covered (child) |
| ComboBox | `<FieldError>` | `ComboBox.FieldError` components/ComboBox/ComboBox.tsx:96 | `abmex-ui-v2-combobox-fielderror` | covered (child) |
| ComboBox | `<Popover>` | `ComboBox.Popover` components/ComboBox/ComboBox.tsx:89 | `abmex-ui-v2-combobox-popover` | covered (child) |
| ComboBox | `<ListBox>` | `ComboBox.ListBox` components/ComboBox/ComboBox.tsx:90 | `abmex-ui-v2-combobox-listbox` | covered (child) |
| DateField | `<DateField>` | `DateField` components/DateField/DateField.tsx:66 | `abmex-ui-v2-datefield` | covered (root) |
| DateField | `<Label>` | `DateField.Label` components/DateField/DateField.tsx:43 | `abmex-ui-v2-datefield-label` | covered (child) |
| DateField | `<DateInput>` | `DateField.Input` components/DateField/DateField.tsx:68 | `abmex-ui-v2-datefield-dateinput` | covered (child) |
| DateField | `<DateSegment>` | `DateInput.Segment` components/DateInput/DateInput.tsx:60 | `abmex-ui-v2-dateinput-datesegment` | covered (child of DateInput) |
| DateField | `<Text slot="description">` | `DateField.Description` components/DateField/DateField.tsx:44 | `abmex-ui-v2-datefield-description` | covered (child) |
| DateField | `<FieldError>` | `DateField.FieldError` components/DateField/DateField.tsx:49 | `abmex-ui-v2-datefield-fielderror` | covered (child) |
| DatePicker | `<DatePicker>` | `DatePicker` components/DatePicker/DatePicker.tsx:57 | `abmex-ui-v2-datepicker` | covered (root) |
| DatePicker | `<Label>` | `DatePicker.Label` components/DateField/DateField.tsx:43 | `abmex-ui-v2-datepicker-label` | covered (child) |
| DatePicker | `<Group>` | `DatePicker.Group` components/DatePicker/DatePicker.tsx:59 | `abmex-ui-v2-datepicker-group` | covered (child) |
| DatePicker | `<DateInput>` | `DatePicker.Input` components/DatePicker/DatePicker.tsx:60 | `abmex-ui-v2-datepicker-dateinput` | covered (child) |
| DatePicker | `<Button>` | `DatePicker.Button` components/DatePicker/DatePicker.tsx:61 | `abmex-ui-v2-datepicker-button` | covered (child) |
| DatePicker | `<Text slot="description">` | `DatePicker.Description` components/DateField/DateField.tsx:44 | `abmex-ui-v2-datepicker-description` | covered (child) |
| DatePicker | `<FieldError>` | `DatePicker.FieldError` components/DateField/DateField.tsx:49 | `abmex-ui-v2-datepicker-fielderror` | covered (child) |
| DatePicker | `<Popover>` | `DatePicker.Popover` components/DatePicker/DatePicker.tsx:62 | `abmex-ui-v2-datepicker-popover` | covered (child) |
| DatePicker | `<Calendar>` | `DatePicker.Calendar` components/DatePicker/DatePicker.tsx:64 | `abmex-ui-v2-datepicker-calendar` | covered (child) |
| DateRangePicker | `<DateRangePicker>` | `DateRangePicker` components/DateRangePicker/DateRangePicker.tsx:58 | `abmex-ui-v2-daterangepicker` | covered (root) |
| DateRangePicker | `<Label>` | `DateRangePicker.Label` components/DateField/DateField.tsx:43 | `abmex-ui-v2-daterangepicker-label` | covered (child) |
| DateRangePicker | `<Group>` | `DateRangePicker.Group` components/DateRangePicker/DateRangePicker.tsx:60 | `abmex-ui-v2-daterangepicker-group` | covered (child) |
| DateRangePicker | `<DateInput slot="start">` | `DateRangePicker.Start` components/DateRangePicker/DateRangePicker.tsx:61 | `abmex-ui-v2-daterangepicker-start` | covered (child) |
| DateRangePicker | `<DateInput slot="end">` | `DateRangePicker.End` components/DateRangePicker/DateRangePicker.tsx:62 | `abmex-ui-v2-daterangepicker-end` | covered (child) |
| DateRangePicker | `<Button>` | `DateRangePicker.Button` components/DateRangePicker/DateRangePicker.tsx:63 | `abmex-ui-v2-daterangepicker-button` | covered (child) |
| DateRangePicker | `<Text slot="description">` | `DateRangePicker.Description` components/DateField/DateField.tsx:44 | `abmex-ui-v2-daterangepicker-description` | covered (child) |
| DateRangePicker | `<FieldError>` | `DateRangePicker.FieldError` components/DateField/DateField.tsx:49 | `abmex-ui-v2-daterangepicker-fielderror` | covered (child) |
| DateRangePicker | `<Popover>` | `DateRangePicker.Popover` components/DateRangePicker/DateRangePicker.tsx:64 | `abmex-ui-v2-daterangepicker-popover` | covered (child) |
| DateRangePicker | `<RangeCalendar>` | `DateRangePicker.RangeCalendar` components/DateRangePicker/DateRangePicker.tsx:66 | `abmex-ui-v2-daterangepicker-rangecalendar` | covered (child) |
| Disclosure | `<Disclosure>` | `Disclosure` components/Disclosure/Disclosure.tsx:122 | `abmex-ui-v2-disclosure` | covered (root) |
| Disclosure | `<Heading>` | `Disclosure.Heading` components/Disclosure/Disclosure.tsx:81 | `abmex-ui-v2-disclosure-heading` | covered (child) |
| Disclosure | `<Button slot="trigger">` | `Disclosure.Trigger` components/Disclosure/Disclosure.tsx:83 | `abmex-ui-v2-disclosure-trigger` | covered (child) |
| Disclosure | `<DisclosurePanel>` | `Disclosure.Panel` components/Disclosure/Disclosure.tsx:89 | `abmex-ui-v2-disclosure-disclosurepanel` | covered (child) |
| DisclosureGroup | `<DisclosureGroup>` | `DisclosureGroup` components/DisclosureGroup/DisclosureGroup.tsx:28 | `abmex-ui-v2-disclosuregroup` | covered (root) |
| DisclosureGroup | `<Disclosure>` | `Disclosure` components/Disclosure/Disclosure.tsx:122 | `abmex-ui-v2-disclosure` | covered (standalone root, CCC-6) |
| DropZone | `<DropZone>` | `DropZone` components/DropZone/DropZone.tsx:26 | `abmex-ui-v2-dropzone` | covered (root) |
| DropZone | `<Text slot="label">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="label"`; DropZone has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| FileTrigger | `<FileTrigger>` | `FileTrigger` components/FileTrigger/index.ts:4 | `abmex-ui-v2-filetrigger` | covered (root) |
| FileTrigger | `<Button>` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | covered (standalone root, CCC-6) |
| GridList | `<GridList>` | `GridList` components/GridList/GridList.tsx:80 | `abmex-ui-v2-gridlist` | covered (root) |
| GridList | `<GridListItem>` | `GridList.Item` components/GridList/GridList.tsx:81 | `abmex-ui-v2-gridlist-gridlistitem` | covered (child) |
| GridList | `<Button slot="drag">` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | standalone: the ABMEX Button with RAC's `slot="drag"`; GridList has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| GridList | `<Checkbox slot="selection">` | `Checkbox` components/Checkbox/Checkbox.tsx:139 | `abmex-ui-v2-checkbox` | standalone: the ABMEX Checkbox with RAC's `slot="selection"`; GridList has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| GridList | `<SelectionIndicator>` | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (standalone root, CCC-6) |
| GridList | `<GridListLoadMoreItem>` | `GridList.LoadMoreItem` components/GridList/GridList.tsx:85 | `abmex-ui-v2-gridlist-gridlistloadmoreitem` | covered (child) |
| ListBox | `<ListBox>` | `ListBox` components/ListBox/ListBox.tsx:80 | `abmex-ui-v2-listbox` | covered (root) |
| ListBox | `<ListBoxItem>` | `ListBox.Item` components/ListBox/ListBox.tsx:81 | `abmex-ui-v2-listbox-listboxitem` | covered (child) |
| ListBox | `<Text slot="label">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="label"`; ListBox has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| ListBox | `<Text slot="description">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="description"`; ListBox has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| ListBox | `<SelectionIndicator>` | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (standalone root, CCC-6) |
| ListBox | `<ListBoxSection>` | `ListBox.Section` components/ListBox/ListBox.tsx:82 | `abmex-ui-v2-listbox-listboxsection` | covered (child) |
| ListBox | `<Header>` | `Header` components/Header/Header.tsx:21 | `abmex-ui-v2-header` | covered (standalone root, CCC-6) |
| ListBox | `<ListBoxLoadMoreItem>` | `ListBox.LoadMoreItem` components/ListBox/ListBox.tsx:84 | `abmex-ui-v2-listbox-listboxloadmoreitem` | covered (child) |
| Menu | `<MenuTrigger>` | `MenuTrigger` components/Menu/Menu.tsx:23 | `abmex-ui-v2-menu-menutrigger` | covered (child) |
| Menu | `<Button>` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | covered (standalone root, CCC-6) |
| Menu | `<Popover>` | `Popover` components/Popover/Popover.tsx:65 | `abmex-ui-v2-popover` | covered (standalone root, CCC-6) |
| Menu | `<Menu>` | `Menu` components/Menu/Menu.tsx:72 | `abmex-ui-v2-menu` | covered (root) |
| Menu | `<MenuItem>` | `Menu.Item` components/Menu/Menu.tsx:73 | `abmex-ui-v2-menu-menuitem` | covered (child) |
| Menu | `<Text slot="label">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="label"`; Menu has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Menu | `<Text slot="description">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="description"`; Menu has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Menu | `<Keyboard>` | `Keyboard` components/Keyboard/Keyboard.tsx:24 | `abmex-ui-v2-keyboard` | covered (standalone root, CCC-6) |
| Menu | `<SelectionIndicator>` | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (standalone root, CCC-6) |
| Menu | `<Separator>` | `Separator` components/Separator/Separator.tsx:29 | `abmex-ui-v2-separator` | covered (standalone root, CCC-6) |
| Menu | `<MenuSection>` | `Menu.Section` components/Menu/Menu.tsx:74 | `abmex-ui-v2-menu-menusection` | covered (child) |
| Menu | `<Header>` | `Header` components/Header/Header.tsx:21 | `abmex-ui-v2-header` | covered (standalone root, CCC-6) |
| Menu | `<SubmenuTrigger>` | `SubmenuTrigger` components/Menu/Menu.tsx:23 | `abmex-ui-v2-menu-submenutrigger` | covered (child) |
| Menu | `<MenuLoadMoreItem>` | `Menu.LoadMoreItem` components/Menu/Menu.tsx:76 | `abmex-ui-v2-menu-menuloadmoreitem` | covered (child) |
| Meter | `<Meter>` | `Meter` components/Meter/Meter.tsx:88 | `abmex-ui-v2-meter` | covered (root) |
| Meter | `<Label>` | `Meter.Label` components/Meter/Meter.tsx:89 | `abmex-ui-v2-meter-label` | covered (child) |
| Modal | `<DialogTrigger>` | `DialogTrigger` components/Dialog/Dialog.tsx:15 | `abmex-ui-v2-dialog-dialogtrigger` | covered (child) |
| Modal | `<Button>` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | covered (standalone root, CCC-6) |
| Modal | `<ModalOverlay>` | none | none | declined: see `ModalOverlay` above |
| Modal | `<Modal>` | `Modal` components/Modal/Modal.tsx:43 | `abmex-ui-v2-modal` | covered (root) |
| Modal | `<Dialog>` | `Dialog` components/Dialog/Dialog.tsx:55 | `abmex-ui-v2-dialog` | covered (root) |
| Modal | `<Heading slot="title">` | `Dialog.Title` components/Dialog/Dialog.tsx:56 | `abmex-ui-v2-dialog-title` | covered (child) |
| Modal | `<Text slot="description">` | `Dialog.Description` components/Dialog/Dialog.tsx:57 | `abmex-ui-v2-dialog-description` | covered (child) |
| Modal | `<Button slot="close">` | `Dialog.Close` components/Dialog/Dialog.tsx:62 | `abmex-ui-v2-dialog-close` | covered (child) |
| NavigationTree | `<NavigationTree>` | `NavigationTree` components/NavigationTree/NavigationTree.tsx:66 | `abmex-ui-v2-navigationtree` | covered (root) |
| NavigationTree | `<NavigationTreeSection>` | `NavigationTree.Section` components/NavigationTree/NavigationTree.tsx:70 | `abmex-ui-v2-navigationtree-navigationtreesection` | covered (child) |
| NavigationTree | `<NavigationTreeHeader>` | `NavigationTree.Header` components/NavigationTree/NavigationTree.tsx:71 | `abmex-ui-v2-navigationtree-navigationtreeheader` | covered (child) |
| NavigationTree | `<NavigationTreeItem>` | `NavigationTree.Item` components/NavigationTree/NavigationTree.tsx:67 | `abmex-ui-v2-navigationtree-navigationtreeitem` | covered (child) |
| NavigationTree | `<NavigationTreeItemContent>` | `NavigationTree.ItemContent` components/NavigationTree/NavigationTree.tsx:69 | `abmex-ui-v2-navigationtree-navigationtreeitemcontent` | covered (child) |
| NavigationTree | `<Link>` | `Link` components/Link/Link.tsx:26 | `abmex-ui-v2-link` | covered (standalone root, CCC-6) |
| NavigationTree | `<Button slot="chevron">` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | standalone: the ABMEX Button with RAC's `slot="chevron"`; NavigationTree has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| NumberField | `<NumberField>` | `NumberField` components/NumberField/NumberField.tsx:76 | `abmex-ui-v2-numberfield` | covered (root) |
| NumberField | `<Label>` | `NumberField.Label` components/NumberField/NumberField.tsx:77 | `abmex-ui-v2-numberfield-label` | covered (child) |
| NumberField | `<Group>` | `NumberField.Group` components/NumberField/NumberField.tsx:78 | `abmex-ui-v2-numberfield-group` | covered (child) |
| NumberField | `<Input>` | `NumberField.Input` components/NumberField/NumberField.tsx:79 | `abmex-ui-v2-numberfield-input` | covered (child) |
| NumberField | `<Button slot="increment">` | `NumberField.Increment` components/NumberField/NumberField.tsx:80 | `abmex-ui-v2-numberfield-increment` | covered (child) |
| NumberField | `<Button slot="decrement">` | `NumberField.Decrement` components/NumberField/NumberField.tsx:81 | `abmex-ui-v2-numberfield-decrement` | covered (child) |
| NumberField | `<Text slot="description">` | `NumberField.Description` components/NumberField/NumberField.tsx:82 | `abmex-ui-v2-numberfield-description` | covered (child) |
| NumberField | `<FieldError>` | `NumberField.FieldError` components/NumberField/NumberField.tsx:87 | `abmex-ui-v2-numberfield-fielderror` | covered (child) |
| Popover | `<DialogTrigger>` | `DialogTrigger` components/Dialog/Dialog.tsx:15 | `abmex-ui-v2-dialog-dialogtrigger` | covered (child of Dialog) |
| Popover | `<Button>` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | covered (standalone root, CCC-6) |
| Popover | `<Popover>` | `Popover` components/Popover/Popover.tsx:65 | `abmex-ui-v2-popover` | covered (root) |
| Popover | `<OverlayArrow>` | `Popover.Arrow` components/Popover/Popover.tsx:66 | `abmex-ui-v2-popover-overlayarrow` | covered (child) |
| PreviewTrigger | `<PreviewTrigger>` | `PreviewTrigger` components/Popover/index.ts:5 | `abmex-ui-v2-popover-previewtrigger` | covered (child) |
| PreviewTrigger | `<Link>` | `Link` components/Link/Link.tsx:26 | `abmex-ui-v2-link` | covered (standalone root, CCC-6) |
| PreviewTrigger | `<Button>` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | covered (standalone root, CCC-6) |
| PreviewTrigger | `<Focusable>` | `Focusable` components/Focusable/index.ts:4 | `abmex-ui-v2-focusable` | covered (standalone root, CCC-6) |
| PreviewTrigger | `<Popover>` | `Popover` components/Popover/Popover.tsx:65 | `abmex-ui-v2-popover` | covered (root) |
| ProgressBar | `<ProgressBar>` | `ProgressBar` components/ProgressBar/ProgressBar.tsx:62 | `abmex-ui-v2-progressbar` | covered (root) |
| ProgressBar | `<Label>` | `ProgressBar.Label` components/ProgressBar/ProgressBar.tsx:63 | `abmex-ui-v2-progressbar-label` | covered (child) |
| ProgressList | `<ProgressList>` | `ProgressList` components/ProgressList/ProgressList.tsx:60 | `abmex-ui-v2-progresslist` | covered (root) |
| ProgressList | `<ProgressListItem>` | `ProgressList.Item` components/ProgressList/ProgressList.tsx:61 | `abmex-ui-v2-progresslist-progresslistitem` | covered (child) |
| ProgressList | `<ProgressListItemContent>` | `ProgressList.ItemContent` components/ProgressList/ProgressList.tsx:62 | `abmex-ui-v2-progresslist-progresslistitemcontent` | covered (child) |
| RadioGroup | `<RadioGroup>` | `RadioGroup` components/RadioGroup/RadioGroup.tsx:155 | `abmex-ui-v2-radiogroup` | covered (root) |
| RadioGroup | `<Label>` | `RadioGroup.Label` components/RadioGroup/RadioGroup.tsx:156 | `abmex-ui-v2-radiogroup-label` | covered (child) |
| RadioGroup | `<RadioField>` | `RadioGroup.RadioField` components/RadioGroup/RadioGroup.tsx:158 | `abmex-ui-v2-radiogroup-radiofield` | covered (child) |
| RadioGroup | `<RadioButton>` | `RadioGroup.RadioButton` components/RadioGroup/RadioGroup.tsx:159 | `abmex-ui-v2-radiogroup-radiobutton` | covered (child) |
| RadioGroup | `<SelectionIndicator>` | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (standalone root, CCC-6) |
| RadioGroup | `<Text slot="description">` | `RadioGroup.Description` components/RadioGroup/RadioGroup.tsx:160 | `abmex-ui-v2-radiogroup-description` | covered (child) |
| RadioGroup | `<FieldError>` | `RadioGroup.FieldError` components/RadioGroup/RadioGroup.tsx:165 | `abmex-ui-v2-radiogroup-fielderror` | covered (child) |
| RangeCalendar | `<RangeCalendar>` | `RangeCalendar` components/RangeCalendar/RangeCalendar.tsx:45 | `abmex-ui-v2-rangecalendar` | covered (root) |
| RangeCalendar | `<CalendarHeading>` | `RangeCalendar.Heading` components/Calendar/Calendar.tsx:147 | `abmex-ui-v2-rangecalendar-calendarheading` | covered (child) |
| RangeCalendar | `<CalendarMonthPicker>` | `RangeCalendar.MonthPicker` components/Calendar/Calendar.tsx:139 | `abmex-ui-v2-rangecalendar-calendarmonthpicker` | covered (child) |
| RangeCalendar | `<CalendarYearPicker>` | `RangeCalendar.YearPicker` components/Calendar/Calendar.tsx:143 | `abmex-ui-v2-rangecalendar-calendaryearpicker` | covered (child) |
| RangeCalendar | `<Button slot="previous">` | `RangeCalendar.Previous` components/Calendar/Calendar.tsx:147 | `abmex-ui-v2-rangecalendar-previous` | covered (child) |
| RangeCalendar | `<Button slot="next">` | `RangeCalendar.Next` components/Calendar/Calendar.tsx:147 | `abmex-ui-v2-rangecalendar-next` | covered (child) |
| RangeCalendar | `<CalendarGrid>` | `RangeCalendar.Grid` components/Calendar/Calendar.tsx:100 | `abmex-ui-v2-rangecalendar-calendargrid` | covered (child) |
| RangeCalendar | `<CalendarGridHeader>` | `RangeCalendar.GridHeader` components/Calendar/Calendar.tsx:101 | `abmex-ui-v2-rangecalendar-calendargridheader` | covered (child) |
| RangeCalendar | `<CalendarHeaderCell>` | `RangeCalendar.HeaderCell` components/Calendar/Calendar.tsx:102 | `abmex-ui-v2-rangecalendar-calendarheadercell` | covered (child) |
| RangeCalendar | `<CalendarGridBody>` | `RangeCalendar.GridBody` components/Calendar/Calendar.tsx:103 | `abmex-ui-v2-rangecalendar-calendargridbody` | covered (child) |
| RangeCalendar | `<CalendarCell>` | `RangeCalendar.Cell` components/Calendar/Calendar.tsx:104 | `abmex-ui-v2-rangecalendar-calendarcell` | covered (child) |
| RangeCalendar | `<Text slot="errorMessage">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="errorMessage"`; RangeCalendar has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| SearchField | `<SearchField>` | `SearchField` components/SearchField/SearchField.tsx:56 | `abmex-ui-v2-searchfield` | covered (root) |
| SearchField | `<Label>` | `SearchField.Label` components/SearchField/SearchField.tsx:57 | `abmex-ui-v2-searchfield-label` | covered (child) |
| SearchField | `<Input>` | `SearchField.Input` components/SearchField/SearchField.tsx:58 | `abmex-ui-v2-searchfield-input` | covered (child) |
| SearchField | `<Button>` | `SearchField.Button` components/SearchField/SearchField.tsx:59 | `abmex-ui-v2-searchfield-button` | covered (child) |
| SearchField | `<Text slot="description">` | `SearchField.Description` components/SearchField/SearchField.tsx:60 | `abmex-ui-v2-searchfield-description` | covered (child) |
| SearchField | `<FieldError>` | `SearchField.FieldError` components/SearchField/SearchField.tsx:65 | `abmex-ui-v2-searchfield-fielderror` | covered (child) |
| Select | `<Select>` | `Select` components/Select/Select.tsx:109 | `abmex-ui-v2-select` | covered (root) |
| Select | `<Label>` | `Select.Label` components/Select/Select.tsx:110 | `abmex-ui-v2-select-label` | covered (child) |
| Select | `<Button>` | `Select.Trigger` components/Select/Select.tsx:111 | `abmex-ui-v2-select-button` | covered (child) |
| Select | `<SelectValue>` | `Select.Value` components/Select/Select.tsx:112 | `abmex-ui-v2-select-selectvalue` | covered (child) |
| Select | `<Text slot="description">` | `Select.Description` components/Select/Select.tsx:116 | `abmex-ui-v2-select-description` | covered (child) |
| Select | `<FieldError>` | `Select.FieldError` components/Select/Select.tsx:121 | `abmex-ui-v2-select-fielderror` | covered (child) |
| Select | `<Popover>` | `Select.Popover` components/Select/Select.tsx:114 | `abmex-ui-v2-select-popover` | covered (child) |
| Select | `<ListBox>` | `Select.ListBox` components/Select/Select.tsx:115 | `abmex-ui-v2-select-listbox` | covered (child) |
| Sheet | `<SheetTrigger>` | `SheetTrigger` components/Sheet/Sheet.tsx:24 | `abmex-ui-v2-sheet-sheettrigger` | covered (child) |
| Sheet | `<Button>` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | covered (standalone root, CCC-6) |
| Sheet | `<SheetOverlay>` | none | none | declined: see `SheetOverlay` above |
| Sheet | `<SheetBackdrop>` | none | none | declined: see `SheetBackdrop` above |
| Sheet | `<Sheet>` | `Sheet` components/Sheet/Sheet.tsx:101 | `abmex-ui-v2-sheet` | covered (root) |
| Sheet | `<SheetContent>` | `Sheet.Content` components/Sheet/Sheet.tsx:102 | `abmex-ui-v2-sheet-sheetcontent` | covered (child) |
| Sheet | `<Heading slot="title">` | `Heading` components/Heading/Heading.tsx:35 | `abmex-ui-v2-heading` | standalone: the ABMEX Heading with RAC's `slot="title"`; Sheet has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Sheet | `<Text slot="description">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="description"`; Sheet has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Sheet | `<Button slot="close">` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | standalone: the ABMEX Button with RAC's `slot="close"`; Sheet has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Slider | `<Slider>` | `Slider` components/Slider/Slider.tsx:81 | `abmex-ui-v2-slider` | covered (root) |
| Slider | `<Label>` | `Slider.Label` components/Slider/Slider.tsx:82 | `abmex-ui-v2-slider-label` | covered (child) |
| Slider | `<SliderOutput>` | `Slider.Output` components/Slider/Slider.tsx:83 | `abmex-ui-v2-slider-slideroutput` | covered (child) |
| Slider | `<SliderTrack>` | `Slider.Track` components/Slider/Slider.tsx:84 | `abmex-ui-v2-slider-slidertrack` | covered (child) |
| Slider | `<SliderFill>` | `Slider.Fill` components/Slider/Slider.tsx:85 | `abmex-ui-v2-slider-sliderfill` | covered (child) |
| Slider | `<SliderThumb>` | `Slider.Thumb` components/Slider/Slider.tsx:86 | `abmex-ui-v2-slider-sliderthumb` | covered (child) |
| Slider | `<NumberField slot="0">` | `NumberField` components/NumberField/NumberField.tsx:76 | `abmex-ui-v2-numberfield` | standalone: the ABMEX NumberField with RAC's `slot="0"`; Slider has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Switch | `<SwitchField>` | `Switch.Field` components/Switch/Switch.tsx:117 | `abmex-ui-v2-switch-switchfield` | covered (child) |
| Switch | `<SwitchButton>` | `Switch.Button` components/Switch/Switch.tsx:126 | `abmex-ui-v2-switch-switchbutton` | covered (child) |
| Switch | `<Text slot="description">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="description"`; Switch has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Switch | `<FieldError>` | `FieldError` components/FieldError/FieldError.tsx:27 | `abmex-ui-v2-fielderror` | covered (standalone root, CCC-6) |
| Table | `<ResizableTableContainer>` | `ResizableTableContainer` components/ResizableTableContainer/ResizableTableContainer.tsx:27 | `abmex-ui-v2-resizabletablecontainer` | covered (standalone root, CCC-6) |
| Table | `<Table>` | `Table` components/Table/Table.tsx:108 | `abmex-ui-v2-table` | covered (root) |
| Table | `<TableHeader>` | `Table.Header` components/Table/Table.tsx:109 | `abmex-ui-v2-table-tableheader` | covered (child) |
| Table | `<Column>` | `Table.Column` components/Table/Table.tsx:110 | `abmex-ui-v2-table-column` | covered (child) |
| Table | `<Checkbox slot="selection">` | `Checkbox` components/Checkbox/Checkbox.tsx:139 | `abmex-ui-v2-checkbox` | standalone: the ABMEX Checkbox with RAC's `slot="selection"`; Table has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Table | `<ColumnResizer>` | `Table.ColumnResizer` components/Table/Table.tsx:111 | `abmex-ui-v2-table-columnresizer` | covered (child) |
| Table | `<TableBody>` | `Table.Body` components/Table/Table.tsx:112 | `abmex-ui-v2-table-tablebody` | covered (child) |
| Table | `<Row>` | `Table.Row` components/Table/Table.tsx:113 | `abmex-ui-v2-table-row` | covered (child) |
| Table | `<Cell>` | `Table.Cell` components/Table/Table.tsx:114 | `abmex-ui-v2-table-cell` | covered (child) |
| Table | `<Button slot="drag">` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | standalone: the ABMEX Button with RAC's `slot="drag"`; Table has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Table | `<SelectionIndicator>` | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (standalone root, CCC-6) |
| Table | `<Button slot="chevron">` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | standalone: the ABMEX Button with RAC's `slot="chevron"`; Table has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Table | `<TableLoadMoreItem>` | `Table.LoadMoreItem` components/Table/Table.tsx:117 | `abmex-ui-v2-table-tableloadmoreitem` | covered (child) |
| Table | `<TableFooter>` | `Table.Footer` components/Table/Table.tsx:115 | `abmex-ui-v2-table-tablefooter` | covered (child) |
| Tabs | `<Tabs>` | `Tabs` components/Tabs/Tabs.tsx:79 | `abmex-ui-v2-tabs` | covered (root) |
| Tabs | `<TabList>` | `Tabs.List` components/Tabs/Tabs.tsx:81 | `abmex-ui-v2-tabs-tablist` | covered (child) |
| Tabs | `<Tab>` | `Tabs.Tab` components/Tabs/Tabs.tsx:82 | `abmex-ui-v2-tabs-tab` | covered (child) |
| Tabs | `<SelectionIndicator>` | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (standalone root, CCC-6) |
| Tabs | `<TabPanels>` | `Tabs.Panels` components/Tabs/Tabs.tsx:83 | `abmex-ui-v2-tabs-tabpanels` | covered (child) |
| Tabs | `<TabPanel>` | `Tabs.Panel` components/Tabs/Tabs.tsx:84 | `abmex-ui-v2-tabs-tabpanel` | covered (child) |
| TagGroup | `<TagGroup>` | `TagGroup` components/TagGroup/TagGroup.tsx:79 | `abmex-ui-v2-taggroup` | covered (root) |
| TagGroup | `<Label>` | `TagGroup.Label` components/TagGroup/TagGroup.tsx:80 | `abmex-ui-v2-taggroup-label` | covered (child) |
| TagGroup | `<TagList>` | `TagGroup.List` components/TagGroup/TagGroup.tsx:81 | `abmex-ui-v2-taggroup-taglist` | covered (child) |
| TagGroup | `<Tag>` | `TagGroup.Tag` components/TagGroup/TagGroup.tsx:82 | `abmex-ui-v2-taggroup-tag` | covered (child) |
| TagGroup | `<SelectionIndicator>` | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (standalone root, CCC-6) |
| TagGroup | `<Button slot="remove">` | `TagGroup.Remove` components/TagGroup/TagGroup.tsx:83 | `abmex-ui-v2-taggroup-remove` | covered (child) |
| TagGroup | `<Text slot="description">` | `TagGroup.Description` components/TagGroup/TagGroup.tsx:88 | `abmex-ui-v2-taggroup-description` | covered (child) |
| TagGroup | `<Text slot="errorMessage">` | `TagGroup.ErrorMessage` components/TagGroup/TagGroup.tsx:93 | `abmex-ui-v2-taggroup-errormessage` | covered (child) |
| TextField | `<TextField>` | `TextField` components/TextField/TextField.tsx:65 | `abmex-ui-v2-textfield` | covered (root) |
| TextField | `<Label>` | `TextField.Label` components/TextField/TextField.tsx:66 | `abmex-ui-v2-textfield-label` | covered (child) |
| TextField | `<Input>` | `TextField.Input` components/TextField/TextField.tsx:67 | `abmex-ui-v2-textfield-input` | covered (child) |
| TextField | `<TextArea>` | `TextField.TextArea` components/TextField/TextField.tsx:68 | `abmex-ui-v2-textfield-textarea` | covered (child) |
| TextField | `<Text slot="description">` | `TextField.Description` components/TextField/TextField.tsx:69 | `abmex-ui-v2-textfield-description` | covered (child) |
| TextField | `<FieldError>` | `TextField.FieldError` components/TextField/TextField.tsx:70 | `abmex-ui-v2-textfield-fielderror` | covered (child) |
| TimeField | `<TimeField>` | `TimeField` components/TimeField/TimeField.tsx:44 | `abmex-ui-v2-timefield` | covered (root) |
| TimeField | `<Label>` | `TimeField.Label` components/DateField/DateField.tsx:43 | `abmex-ui-v2-timefield-label` | covered (child) |
| TimeField | `<DateInput>` | `TimeField.Input` components/TimeField/TimeField.tsx:46 | `abmex-ui-v2-timefield-dateinput` | covered (child) |
| TimeField | `<DateSegment>` | `DateInput.Segment` components/DateInput/DateInput.tsx:60 | `abmex-ui-v2-dateinput-datesegment` | covered (child of DateInput) |
| TimeField | `<Text slot="description">` | `TimeField.Description` components/DateField/DateField.tsx:44 | `abmex-ui-v2-timefield-description` | covered (child) |
| TimeField | `<FieldError>` | `TimeField.FieldError` components/DateField/DateField.tsx:49 | `abmex-ui-v2-timefield-fielderror` | covered (child) |
| Toast | `<ToastRegion>` | `ToastRegion` experimental/Toast/Toast.tsx:134 | `abmex-ui-v2-experimental-toast-toastregion` | covered (child) |
| Toast | `<Toast>` | `Toast` experimental/Toast/Toast.tsx:161 | `abmex-ui-v2-experimental-toast` | covered (root) |
| Toast | `<ToastContent>` | `Toast.Content` experimental/Toast/Toast.tsx:162 | `abmex-ui-v2-experimental-toast-toastcontent` | covered (child) |
| Toast | `<Text slot="title">` | `Toast.Title` experimental/Toast/Toast.tsx:163 | `abmex-ui-v2-experimental-toast-title` | covered (child) |
| Toast | `<Text slot="description">` | `Toast.Description` experimental/Toast/Toast.tsx:167 | `abmex-ui-v2-experimental-toast-description` | covered (child) |
| Toast | `<Button slot="close">` | `Toast.Close` experimental/Toast/Toast.tsx:173 | `abmex-ui-v2-experimental-toast-close` | covered (child) |
| ToggleButtonGroup | `<ToggleButtonGroup>` | `ToggleButtonGroup` components/ToggleButtonGroup/ToggleButtonGroup.tsx:26 | `abmex-ui-v2-togglebuttongroup` | covered (root) |
| ToggleButtonGroup | `<ToggleButton>` | `ToggleButton` components/ToggleButton/ToggleButton.tsx:32 | `abmex-ui-v2-togglebutton` | covered (standalone root, CCC-6) |
| ToggleButtonGroup | `<SelectionIndicator>` | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (standalone root, CCC-6) |
| TokenField | `<TokenField>` | `TokenField` components/TokenField/TokenField.tsx:70 | `abmex-ui-v2-tokenfield` | covered (root) |
| TokenField | `<Label>` | `TokenField.Label` components/TokenField/TokenField.tsx:71 | `abmex-ui-v2-tokenfield-label` | covered (child) |
| TokenField | `<TokenInput>` | `TokenField.Input` components/TokenField/TokenField.tsx:72 | `abmex-ui-v2-tokenfield-tokeninput` | covered (child) |
| TokenField | `<Token>` | `TokenField.Token` components/TokenField/TokenField.tsx:73 | `abmex-ui-v2-tokenfield-token` | covered (child) |
| TokenField | `<Text slot="description">` | `TokenField.Description` components/TokenField/TokenField.tsx:74 | `abmex-ui-v2-tokenfield-description` | covered (child) |
| Toolbar | `<Toolbar>` | `Toolbar` components/Toolbar/Toolbar.tsx:26 | `abmex-ui-v2-toolbar` | covered (root) |
| Toolbar | `<Button>` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | covered (standalone root, CCC-6) |
| Toolbar | `<ToggleButtonGroup>` | `ToggleButtonGroup` components/ToggleButtonGroup/ToggleButtonGroup.tsx:26 | `abmex-ui-v2-togglebuttongroup` | covered (standalone root, CCC-6) |
| Toolbar | `<ToggleButton>` | `ToggleButton` components/ToggleButton/ToggleButton.tsx:32 | `abmex-ui-v2-togglebutton` | covered (standalone root, CCC-6) |
| Toolbar | `<Separator>` | `Separator` components/Separator/Separator.tsx:29 | `abmex-ui-v2-separator` | covered (standalone root, CCC-6) |
| Toolbar | `<Group>` | `Group` components/Group/Group.tsx:26 | `abmex-ui-v2-group` | covered (standalone root, CCC-6) |
| Toolbar | `<Select>` | `Select` components/Select/Select.tsx:109 | `abmex-ui-v2-select` | covered (standalone root, CCC-6) |
| Tooltip | `<TooltipTrigger>` | `TooltipTrigger` components/Tooltip/Tooltip.tsx:12 | `abmex-ui-v2-tooltip-tooltiptrigger` | covered (child) |
| Tooltip | `<Button>` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | covered (standalone root, CCC-6) |
| Tooltip | `<Tooltip>` | `Tooltip` components/Tooltip/Tooltip.tsx:69 | `abmex-ui-v2-tooltip` | covered (root) |
| Tooltip | `<OverlayArrow>` | `Tooltip.Arrow` components/Tooltip/Tooltip.tsx:70 | `abmex-ui-v2-tooltip-overlayarrow` | covered (child) |
| Tree | `<Tree>` | `Tree` components/Tree/Tree.tsx:88 | `abmex-ui-v2-tree` | covered (root) |
| Tree | `<TreeItem>` | `Tree.Item` components/Tree/Tree.tsx:89 | `abmex-ui-v2-tree-treeitem` | covered (child) |
| Tree | `<TreeItemContent>` | `Tree.ItemContent` components/Tree/Tree.tsx:91 | `abmex-ui-v2-tree-treeitemcontent` | covered (child) |
| Tree | `<Button slot="chevron">` | `Tree.Chevron` components/Tree/Tree.tsx:92 | `abmex-ui-v2-tree-chevron` | covered (child) |
| Tree | `<Checkbox slot="selection">` | `Checkbox` components/Checkbox/Checkbox.tsx:139 | `abmex-ui-v2-checkbox` | standalone: the ABMEX Checkbox with RAC's `slot="selection"`; Tree has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Tree | `<SelectionIndicator>` | `SelectionIndicator` components/SelectionIndicator/SelectionIndicator.tsx:26 | `abmex-ui-v2-selectionindicator` | covered (standalone root, CCC-6) |
| Tree | `<Button slot="drag">` | `Button` components/Button/Button.tsx:56 | `abmex-ui-v2-button` | standalone: the ABMEX Button with RAC's `slot="drag"`; Tree has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Tree | `<Text slot="description">` | `Text` components/Text/Text.tsx:36 | `abmex-ui-v2-text` | standalone: the ABMEX Text with RAC's `slot="description"`; Tree has no dot part for it (contract section 5: a dot part exists only where the compound composes the component) |
| Tree | `<TreeSection>` | `Tree.Section` components/Tree/Tree.tsx:97 | `abmex-ui-v2-tree-treesection` | covered (child) |
| Tree | `<TreeHeader>` | `Tree.Header` components/Tree/Tree.tsx:98 | `abmex-ui-v2-tree-treeheader` | covered (child) |
| Tree | `<TreeLoadMoreItem>` | `Tree.LoadMoreItem` components/Tree/Tree.tsx:100 | `abmex-ui-v2-tree-treeloadmoreitem` | covered (child) |
| Wizard | `<Wizard>` | `Wizard` components/Wizard/Wizard.tsx:85 | `abmex-ui-v2-wizard` | covered (root) |
| Wizard | `<WizardStepList>` | `Wizard.StepList` components/Wizard/Wizard.tsx:86 | `abmex-ui-v2-wizard-wizardsteplist` | covered (child) |
| Wizard | `<WizardStep>` | `Wizard.Step` components/Wizard/Wizard.tsx:87 | `abmex-ui-v2-wizard-wizardstep` | covered (child) |
| Wizard | `<WizardPanels>` | `Wizard.Panels` components/Wizard/Wizard.tsx:88 | `abmex-ui-v2-wizard-wizardpanels` | covered (child) |
| Wizard | `<WizardPanel>` | `Wizard.Panel` components/Wizard/Wizard.tsx:89 | `abmex-ui-v2-wizard-wizardpanel` | covered (child) |
| Wizard | `<Button slot="previous">` | `Wizard.Previous` components/Wizard/Wizard.tsx:90 | `abmex-ui-v2-wizard-previous` | covered (child) |
| Wizard | `<Button slot="next">` | `Wizard.Next` components/Wizard/Wizard.tsx:91 | `abmex-ui-v2-wizard-next` | covered (child) |

## 3. Child entries for ABMEX-only parts

Parts ui-v2 adds that no RAC export or anatomy element names; each has a child entry all the same.

| ui-v2 part | file:line | Storybook id (docs-list) |
|---|---|---|
| `Disclosure.Indicator` | components/Disclosure/Disclosure.tsx:100 | `abmex-ui-v2-disclosure-indicator` |
| `Select.Indicator` | components/Select/Select.tsx:113 | `abmex-ui-v2-select-indicator` |
