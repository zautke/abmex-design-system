// Menu: an atom with dot parts on RAC Menu. RAC owns the collection, actions,
// selection, keyboard navigation, typeahead and submenus. Parts wrap RAC's
// pattern-only pieces directly (CCC-6): Item (MenuItem), Section (MenuSection).
// Section headings, separators and shortcut hints are the standalone ABMEX
// Header, Separator and Keyboard. RAC's element-less MenuTrigger and
// SubmenuTrigger are re-exported here unchanged; put the Menu in an ABMEX
// Popover to open it from a Button.
import type { ReactElement, Ref } from 'react';
import {
  Menu as RACMenu,
  MenuItem as RACMenuItem,
  MenuSection as RACMenuSection,
  type MenuItemProps as RACMenuItemProps,
  type MenuProps as RACMenuProps,
  type MenuSectionProps as RACMenuSectionProps,
  MenuLoadMoreItem as RACMenuLoadMoreItem,
  type MenuLoadMoreItemProps as RACMenuLoadMoreItemProps,
} from 'react-aria-components/Menu';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { listBoxVariants } from '../ListBox/ListBox';

export { MenuTrigger, SubmenuTrigger } from 'react-aria-components/Menu';
export type { MenuTriggerProps, SubmenuTriggerProps } from 'react-aria-components/Menu';

/** Menu's look as a recipe, one function per part (OD-1); items look like ListBox items. */
export const menuVariants = tv({
  extend: listBoxVariants,
  slots: {
    loadMoreItem: 'flex items-center justify-center py-2 text-sm text-fg-muted', root: 'min-w-40', item: 'data-open:bg-surface-2' },
});
const styles = menuVariants();

export type MenuOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Menu?: MenuOwnProps }
}

export interface MenuProps<T extends object = object> extends RACMenuProps<T>, MenuOwnProps {
  /**
   * Classes added after the identity class `abmex-Menu` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Menu'
   */
  className?: RACMenuProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface MenuItemProps<T extends object = object> extends RACMenuItemProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface MenuSectionProps<T extends object = object> extends RACMenuSectionProps<T> {
  ref?: Ref<HTMLElement>;
}

export interface MenuLoadMoreItemProps extends RACMenuLoadMoreItemProps {
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Menu');

function Root<T extends object>(input: MenuProps<T>) {
  const { unstyled, className, ...props } = useDefaults('Menu', input);
  return (
    <Scope value={{ unstyled }}>
      <RACMenu data-slot="menu" {...props} className={composeClassName(className, unstyled, 'abmex-Menu', () => styles.root())} />
    </Scope>
  );
}

/** `Menu` (root) with `.Item` and `.Section`. Collection parts keep RAC's item type parameter. */
export const Menu = Object.assign(Root, {
  Item: partOf<MenuItemProps>(usePart, 'Menu', 'Item', RACMenuItem, { rac: true, defaults: styles.item() }) as <T extends object>(props: MenuItemProps<T>) => ReactElement,
  Section: partOf<MenuSectionProps>(usePart, 'Menu', 'Section', RACMenuSection, { rac: true, defaults: styles.section() }) as <T extends object>(props: MenuSectionProps<T>) => ReactElement,
  /** RAC's MenuLoadMoreItem: the sentinel that loads more items, showing its children while loading. */
  LoadMoreItem: partOf<MenuLoadMoreItemProps>(usePart, 'Menu', 'LoadMoreItem', RACMenuLoadMoreItem, { rac: true, defaults: styles.loadMoreItem() }) as (props: MenuLoadMoreItemProps) => ReactElement,
});
