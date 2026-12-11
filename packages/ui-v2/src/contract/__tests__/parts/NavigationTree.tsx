// Docgen for NavigationTree's parts (see ./docs.ts).
import {
  NavigationTree,
  type NavigationTreeHeaderProps,
  type NavigationTreeItemContentProps,
  type NavigationTreeItemProps,
  type NavigationTreeSectionProps,
} from '../../../components/NavigationTree/NavigationTree';
import type { Part } from './docs';

/** `NavigationTree.Item` (RAC NavigationTreeItem): one page of a NavigationTree, keyed by `id`; nested items are its subpages. It renders only inside a NavigationTree, which owns expansion and focus. */
export const NavigationTreeItem = NavigationTree.Item as Part<NavigationTreeItemProps>;
/** `NavigationTree.ItemContent` (RAC NavigationTreeItemContent, unchanged): the visible row of a `NavigationTree.Item`, holding its ABMEX Link. It renders only inside an item. */
export const NavigationTreeItemContent = NavigationTree.ItemContent as Part<NavigationTreeItemContentProps>;
/** `NavigationTree.Section` (RAC NavigationTreeSection): a group of top-level items under a `NavigationTree.Header`. It renders only inside a NavigationTree. */
export const NavigationTreeSection = NavigationTree.Section as Part<NavigationTreeSectionProps<object>>;
/** `NavigationTree.Header` (RAC NavigationTreeHeader): the heading of a `NavigationTree.Section`. It renders only inside a section. */
export const NavigationTreeHeader = NavigationTree.Header as Part<NavigationTreeHeaderProps>;
