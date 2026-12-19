// ListBox: an atom with dot parts on RAC ListBox. RAC owns the collection,
// selection, keyboard navigation and typeahead. Parts wrap RAC's pattern-only
// pieces directly (CCC-6): Item (ListBoxItem), Section (ListBoxSection). A
// section's heading is the standalone ABMEX Header. RAC reuses ListBox inside
// Select and ComboBox, which configure it through ListBoxContext.
import { useContext, type ReactElement, type Ref } from 'react';
import {
  ListBox as RACListBox,
  ListBoxItem as RACListBoxItem,
  ListBoxSection as RACListBoxSection,
  type ListBoxItemProps as RACListBoxItemProps,
  type ListBoxProps as RACListBoxProps,
  type ListBoxRenderProps,
  type ListBoxSectionProps as RACListBoxSectionProps,
  ListBoxLoadMoreItem as RACListBoxLoadMoreItem,
  type ListBoxLoadMoreItemProps as RACListBoxLoadMoreItemProps,
} from 'react-aria-components/ListBox';
import { CollectionRendererContext } from 'react-aria-components/CollectionBuilder';
import { DropIndicator as RACDropIndicator, type DropIndicatorProps as RACDropIndicatorProps } from 'react-aria-components/useDragAndDrop';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';

/** ListBox's look as a recipe, one function per part (OD-1). Menu reuses `item`. */
export const listBoxVariants = tv({
  slots: {
    loadMoreItem: 'flex items-center justify-center py-2 text-sm text-fg-muted',
    root: 'flex flex-col gap-0.5 p-1 outline-none overflow-auto',
    item: [
      'flex items-center gap-2 min-h-8 px-2 rounded-base text-sm text-fg cursor-default select-none outline-none',
      'focus:bg-surface-2 hover:bg-surface-2 selected:bg-primary-soft selected:text-primary-soft-fg disabled:opacity-disabled',
    ],
    section: 'flex flex-col gap-0.5',
    // RAC renders it between items while a drag is over the list; it has no height of its own.
    dropIndicator: 'drop-target:outline-1 drop-target:outline-offset-0 drop-target:outline-primary',
  },
  variants: {
    // Inside RAC's Virtualizer the root holds one absolutely laid out sizer as tall as the whole
    // list. A flex column would shrink it to the viewport, so nothing could scroll, and padding
    // would shift it: spacing comes from the layout's `padding` and `gap` options instead.
    virtualized: { true: { root: 'block p-0' } },
  },
});

/** Whether the collection is inside RAC's `Virtualizer` (RAC sets no attribute for it; its renderer context says so). */
export const useIsVirtualized = (): boolean => Boolean(useContext(CollectionRendererContext).isVirtualized);
const styles = listBoxVariants();

export type ListBoxOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ListBox?: ListBoxOwnProps }
}

export interface ListBoxProps<T = object> extends RACListBoxProps<T>, ListBoxOwnProps {
  /**
   * Classes added after the identity class `abmex-ListBox` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ListBox'
   */
  className?: RACListBoxProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface ListBoxItemProps<T = object> extends RACListBoxItemProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface ListBoxSectionProps<T = object> extends RACListBoxSectionProps<T> {
  ref?: Ref<HTMLElement>;
}

export interface ListBoxLoadMoreItemProps extends RACListBoxLoadMoreItemProps {
  ref?: Ref<HTMLDivElement>;
}

export interface ListBoxDropIndicatorProps extends RACDropIndicatorProps {
  ref?: Ref<HTMLElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('ListBox');

function Root<T>(input: ListBoxProps<T>) {
  const { unstyled, className, ...props } = useDefaults('ListBox', input);
  const virtualized = useIsVirtualized();
  return (
    <Scope value={{ unstyled }}>
      <RACListBox data-slot="list-box" {...props} className={composeClassName<ListBoxRenderProps>(className, unstyled, 'abmex-ListBox', () => styles.root({ virtualized }))} />
    </Scope>
  );
}

/** `ListBox` (root) with `.Item` and `.Section`. Collection parts keep RAC's item type parameter. */
export const ListBox = Object.assign(Root, {
  Item: partOf<ListBoxItemProps>(usePart, 'ListBox', 'Item', RACListBoxItem, { rac: true, defaults: styles.item() }) as <T>(props: ListBoxItemProps<T>) => ReactElement,
  Section: partOf<ListBoxSectionProps>(usePart, 'ListBox', 'Section', RACListBoxSection, { rac: true, defaults: styles.section() }) as <T>(props: ListBoxSectionProps<T>) => ReactElement,
  /** RAC's ListBoxLoadMoreItem: the sentinel that loads more items, showing its children while loading. */
  LoadMoreItem: partOf<ListBoxLoadMoreItemProps>(usePart, 'ListBox', 'LoadMoreItem', RACListBoxLoadMoreItem, { rac: true, defaults: styles.loadMoreItem() }) as (props: ListBoxLoadMoreItemProps) => ReactElement,
  /** RAC's DropIndicator: where dragged items will land. Return it from useDragAndDrop's `renderDropIndicator`. */
  DropIndicator: partOf<ListBoxDropIndicatorProps>(usePart, 'ListBox', 'DropIndicator', RACDropIndicator, { rac: true, element: 'div', defaults: styles.dropIndicator() }) as (props: ListBoxDropIndicatorProps) => ReactElement,
});
