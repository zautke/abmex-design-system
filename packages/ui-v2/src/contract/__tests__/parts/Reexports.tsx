// Docgen for the React Aria components and classes that ui-v2 re-exports unchanged from an
// element-less folder (contract section 5, CF-32), see ./docs.ts. They are React Aria's own
// objects, so docgen finds no source for them in this repository: each is re-exported here under
// its own name with its React Aria props type and a description, and Storybook attaches the
// result to the object itself. None has an `abmex-*` identity class (none renders a styled
// element of its own), so the props are documented as React Aria types them, without PartDocs.
import type { ComponentProps, ReactElement } from 'react';
import type { TableLayoutProps } from 'react-aria-components/Virtualizer';
import { Autocomplete as AutocompleteExport, type AutocompleteProps } from '../../../components/Autocomplete';
import { Collection as CollectionExport, type CollectionProps } from '../../../components/Collection';
import { ColorPicker as ColorPickerExport, type ColorPickerProps } from '../../../components/ColorPicker';
import { FileTrigger as FileTriggerExport, type FileTriggerProps } from '../../../components/FileTrigger';
import { Focusable as FocusableExport } from '../../../components/Focusable';
import { I18nProvider as I18nProviderExport, type I18nProviderProps } from '../../../components/I18nProvider';
import { Pressable as PressableExport } from '../../../components/Pressable';
import {
  SharedElement as SharedElementExport,
  SharedElementTransition as SharedElementTransitionExport,
  type SharedElementProps,
  type SharedElementTransitionProps,
} from '../../../components/SharedElementTransition';
import {
  GridLayout as GridLayoutExport,
  ListLayout as ListLayoutExport,
  TableLayout as TableLayoutExport,
  Virtualizer as VirtualizerExport,
  WaterfallLayout as WaterfallLayoutExport,
  type GridLayoutOptions,
  type ListLayoutOptions,
  type VirtualizerProps,
  type WaterfallLayoutOptions,
} from '../../../components/Virtualizer';
import { VisuallyHidden as VisuallyHiddenExport, type VisuallyHiddenProps } from '../../../components/VisuallyHidden';

/** A documented re-export: the React Aria object itself, typed with the props (or options) it documents. */
type Documented<P> = (props: P) => ReactElement | null;

/**
 * `Autocomplete` (RAC Autocomplete, re-exported unchanged): renders no element. It connects a
 * field (ABMEX SearchField or TextField) to a collection (ABMEX Menu, ListBox, GridList, TagGroup
 * or Table) written inside it: typing filters the collection with `filter`, and the arrow keys
 * move a virtual focus through the results while DOM focus stays in the field.
 */
export const Autocomplete = AutocompleteExport as Documented<AutocompleteProps<object>>;

/**
 * `Collection` (RAC Collection, re-exported unchanged): renders no element. Inside an ABMEX
 * collection (ListBox, Menu, GridList, Table, Tree) it maps `items` to parts with a render
 * function, where static JSX and dynamic items are mixed: the items of a section under its
 * Header, or the cells of a row.
 */
export const Collection = CollectionExport as Documented<CollectionProps<object>>;

/**
 * `ColorPicker` (RAC ColorPicker, re-exported unchanged): renders no element. It holds one color
 * and shares it, through contexts, with every ABMEX ColorArea, ColorSlider, ColorWheel, ColorField,
 * ColorSwatch and ColorSwatchPicker inside it, so they edit and show the same value.
 */
export const ColorPicker = ColorPickerExport as Documented<ColorPickerProps>;

/**
 * `FileTrigger` (RAC FileTrigger, re-exported unchanged): renders only a hidden file input.
 * Pressing its child (an ABMEX Button, or anything pressable) opens the browser's file picker;
 * `onSelect` receives the chosen files.
 */
export const FileTrigger = FileTriggerExport as Documented<FileTriggerProps>;

/**
 * `Focusable` (React Aria Focusable, re-exported unchanged): renders no element. It makes its one
 * child, a native element with an interactive ARIA role, focusable and a valid trigger for a
 * Tooltip, where an ABMEX Button is not wanted.
 */
export const Focusable = FocusableExport as Documented<ComponentProps<typeof FocusableExport>>;

/**
 * `I18nProvider` (React Aria I18nProvider, re-exported unchanged): renders no element. It sets
 * the locale of every ABMEX component inside it (contract section 13): dates, numbers, calendars,
 * collation and the direction of keyboard navigation follow it. It writes no `dir` attribute:
 * read the direction with `useLocale()` and set `dir` on your page. Without it the browser's
 * locale applies.
 */
export const I18nProvider = I18nProviderExport as Documented<I18nProviderProps>;

/**
 * `Pressable` (React Aria Pressable, re-exported unchanged): renders no element. It gives its one
 * child, a native element with an interactive ARIA role, React Aria's press behaviour (mouse,
 * touch, keyboard and screen reader alike), and makes it a valid trigger for a DialogTrigger or
 * MenuTrigger.
 */
export const Pressable = PressableExport as Documented<ComponentProps<typeof PressableExport>>;

/**
 * `SharedElementTransition` (RAC SharedElementTransition, re-exported unchanged): renders no
 * element. It is the scope in which SharedElements of the same `name` are one element: when one
 * unmounts and another mounts, the new one starts at the old one's position and size and
 * transitions to its own. ABMEX's ready-made indicator built on it is SelectionIndicator.
 */
export const SharedElementTransition = SharedElementTransitionExport as Documented<SharedElementTransitionProps>;

/**
 * `SharedElement` (RAC SharedElement, re-exported unchanged): a `<div>` with no look of its own
 * (it carries the consumer's classes; there is no `abmex-*` identity class). Inside a
 * SharedElementTransition, the SharedElement that mounts takes over from the unmounted one of the
 * same `name` and animates from its position and size with the CSS transition its classes declare.
 */
export const SharedElement = SharedElementExport as Documented<SharedElementProps>;

/**
 * `Virtualizer` (RAC Virtualizer, re-exported unchanged): renders no styled element of its own.
 * It renders only the visible items of the ABMEX ListBox, GridList, Table or Tree inside it and
 * reuses them while scrolling, placing them with a `layout` (ListLayout, GridLayout, TableLayout
 * or WaterfallLayout). The collection needs a bounded height to scroll in.
 */
export const Virtualizer = VirtualizerExport as Documented<VirtualizerProps<object>>;

/**
 * `ListLayout` (a Virtualizer layout class, re-exported unchanged): a vertical or horizontal
 * stack of rows for a virtualized ListBox, GridList or Tree. The props listed are its
 * `layoutOptions`; sizes are CSS pixels, the unit React Aria's layouts measure in. It is a class, not a
 * component: there is no `abmex-*` identity class.
 */
export const ListLayout = ListLayoutExport as unknown as Documented<ListLayoutOptions>;

/**
 * `GridLayout` (a Virtualizer layout class, re-exported unchanged): equal-sized items in as many
 * columns as fit, for a virtualized ListBox or GridList with `layout="grid"`. The props listed
 * are its `layoutOptions`; sizes are CSS pixels, the unit React Aria's layouts measure in. It is a class, not a
 * component: there is no `abmex-*` identity class.
 */
export const GridLayout = GridLayoutExport as unknown as Documented<GridLayoutOptions>;

/**
 * `TableLayout` (a Virtualizer layout class, re-exported unchanged): rows and columns for a
 * virtualized ABMEX Table, with a header that stays in place. The props listed are its
 * `layoutOptions`; sizes are CSS pixels, the unit React Aria's layouts measure in. It is a class, not a
 * component: there is no `abmex-*` identity class.
 */
export const TableLayout = TableLayoutExport as unknown as Documented<TableLayoutProps>;

/**
 * `WaterfallLayout` (a Virtualizer layout class, re-exported unchanged): columns of items of
 * differing heights, each placed in the shortest column, for a virtualized ListBox or GridList
 * with `layout="grid"`. The props listed are its `layoutOptions`; sizes are CSS pixels, the unit
 * React Aria's layouts measure in. It is a class, not a component: there is no `abmex-*` identity class.
 */
export const WaterfallLayout = WaterfallLayoutExport as unknown as Documented<WaterfallLayoutOptions>;

/**
 * `VisuallyHidden` (React Aria VisuallyHidden, re-exported unchanged): hides its children from
 * sight and keeps them for assistive technology, for the text label of an icon-only control or a
 * skip link (`isFocusable` shows it while focused). The element is React Aria's: there is no
 * `abmex-*` identity class.
 */
export const VisuallyHidden = VisuallyHiddenExport as Documented<VisuallyHiddenProps>;
