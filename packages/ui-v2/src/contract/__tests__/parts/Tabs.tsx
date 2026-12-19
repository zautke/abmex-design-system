// Docgen for Tabs' parts (see ./docs.ts).
import { Tabs, type TabsListProps, type TabsPanelProps, type TabsPanelsProps, type TabsTabProps } from '../../../components/Tabs/Tabs';
import type { Part } from './docs';

/** `Tabs.List` (RAC TabList): the row (or column) of `Tabs.Tab`s, named by `aria-label`. It renders only inside Tabs, which owns selection and keyboard navigation. */
export const TabsList = Tabs.List as Part<TabsListProps, {
  /**
   * Classes added after the identity class `abmex-Tabs-List` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Tabs-List'
   */
  className?: TabsListProps['className'];
}>;
/** `Tabs.Tab` (RAC Tab): one tab, keyed by `id` to the `Tabs.Panel` it shows. It renders only inside `Tabs.List`. */
export const TabsTab = Tabs.Tab as Part<TabsTabProps, {
  /**
   * Classes added after the identity class `abmex-Tabs-Tab` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Tabs-Tab'
   */
  className?: TabsTabProps['className'];
}>;
/** `Tabs.Panels` (RAC TabPanels): the container of the `Tabs.Panel`s, which animates between them. It renders only inside Tabs. */
export const TabsPanels = Tabs.Panels as Part<TabsPanelsProps, {
  /**
   * Classes added after the identity class `abmex-Tabs-Panels` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Tabs-Panels'
   */
  className?: TabsPanelsProps['className'];
}>;
/** `Tabs.Panel` (RAC TabPanel): the content of the tab with the same `id`, shown while that tab is selected. It renders only inside `Tabs.Panels`. */
export const TabsPanel = Tabs.Panel as Part<TabsPanelProps, {
  /**
   * Classes added after the identity class `abmex-Tabs-Panel` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Tabs-Panel'
   */
  className?: TabsPanelProps['className'];
}>;
