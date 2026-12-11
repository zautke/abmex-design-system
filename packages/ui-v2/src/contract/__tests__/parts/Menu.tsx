// Docgen for Menu's parts and its re-exported triggers (see ./docs.ts).
import { Menu, MenuTrigger as RACMenuTrigger, SubmenuTrigger as RACSubmenuTrigger, type MenuItemProps, type MenuLoadMoreItemProps, type MenuSectionProps, type MenuTriggerProps, type SubmenuTriggerProps } from '../../../components/Menu/Menu';
import type { Part } from './docs';

/**
 * `MenuTrigger` (RAC MenuTrigger, re-exported unchanged: it renders no element): pairs a
 * trigger Button with a Popover holding a Menu, and opens it on press (or long press).
 */
export const MenuTrigger = RACMenuTrigger as Part<MenuTriggerProps>;
/**
 * `SubmenuTrigger` (RAC SubmenuTrigger, re-exported unchanged): pairs a `Menu.Item` with a
 * Popover holding a submenu, opened on hover, press or arrow key. It renders only inside a Menu.
 */
export const SubmenuTrigger = RACSubmenuTrigger as Part<SubmenuTriggerProps>;
/** `Menu.Item` (RAC MenuItem): one action (or checkable option) of a Menu, keyed by `id`. It renders only inside a Menu, which owns focus and selection. */
export const MenuItem = Menu.Item as Part<MenuItemProps>;
/** `Menu.Section` (RAC MenuSection): a group of Menu items under an ABMEX Header, with its own selection. It renders only inside a Menu. */
export const MenuSection = Menu.Section as Part<MenuSectionProps>;
/** `Menu.LoadMoreItem` (RAC MenuLoadMoreItem): the sentinel at the end of a Menu that calls `onLoadMore` as it scrolls into view, showing its children while `isLoading`. */
export const MenuLoadMoreItem = Menu.LoadMoreItem as Part<MenuLoadMoreItemProps>;
