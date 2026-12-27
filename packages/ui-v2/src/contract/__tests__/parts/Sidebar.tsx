// Docgen for Sidebar's parts (see ./docs.ts).
import { Sidebar, type SidebarContentProps, type SidebarItemProps, type SidebarRailProps, type SidebarSectionProps, type SidebarTriggerProps } from '../../../components/Sidebar/Sidebar';
import type { Part } from './docs';

/** `Sidebar.Header`: the top row, above the scroll container. It renders only inside a Sidebar. */
export const SidebarHeader = Sidebar.Header as Part<SidebarSectionProps, {
  /**
   * Classes added after the identity class `abmex-Sidebar-Header` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sidebar-Header'
   */
  className?: SidebarSectionProps['className'];
}>;
/** `Sidebar.Content`: the scroll container; with `infiniteScroll` it loads page after page until there is no more. It renders only inside a Sidebar. */
export const SidebarContent = Sidebar.Content as Part<SidebarContentProps, {
  /**
   * Classes added after the identity class `abmex-Sidebar-Content` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sidebar-Content'
   */
  className?: SidebarContentProps['className'];
}>;
/** `Sidebar.Footer`: the bottom row, below the scroll container. It renders only inside a Sidebar. */
export const SidebarFooter = Sidebar.Footer as Part<SidebarSectionProps, {
  /**
   * Classes added after the identity class `abmex-Sidebar-Footer` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sidebar-Footer'
   */
  className?: SidebarSectionProps['className'];
}>;
/** `Sidebar.Group`: a set of related items (`role="group"`); name it with `aria-label`. It renders only inside a Sidebar. */
export const SidebarGroup = Sidebar.Group as Part<SidebarSectionProps, {
  /**
   * Classes added after the identity class `abmex-Sidebar-Group` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sidebar-Group'
   */
  className?: SidebarSectionProps['className'];
}>;
/** `Sidebar.GroupLabel`: the visible name of a Group. It renders only inside a Sidebar. */
export const SidebarGroupLabel = Sidebar.GroupLabel as Part<SidebarSectionProps, {
  /**
   * Classes added after the identity class `abmex-Sidebar-GroupLabel` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sidebar-GroupLabel'
   */
  className?: SidebarSectionProps['className'];
}>;
/** `Sidebar.Item`: one row, a link with `href`, else a button. It renders only inside a Sidebar. */
export const SidebarItem = Sidebar.Item as Part<SidebarItemProps, {
  /**
   * Classes added after the identity class `abmex-Sidebar-Item` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sidebar-Item'
   */
  className?: SidebarItemProps['className'];
}>;
/** `Sidebar.Trigger`: the button that collapses and expands the sidebar. It renders only inside a Sidebar. */
export const SidebarTrigger = Sidebar.Trigger as Part<SidebarTriggerProps, {
  /**
   * Classes added after the identity class `abmex-Sidebar-Trigger` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sidebar-Trigger'
   */
  className?: SidebarTriggerProps['className'];
}>;
/** `Sidebar.Rail`: the resize handle, a focusable separator. It renders only inside a Sidebar. */
export const SidebarRail = Sidebar.Rail as Part<SidebarRailProps, {
  /**
   * Classes added after the identity class `abmex-Sidebar-Rail` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sidebar-Rail'
   */
  className?: SidebarRailProps['className'];
}>;
