// Tabs: an atom with dot parts on RAC Tabs (it renders no other system
// component, so it is an atom by CCC-1, however many RAC parts it has). RAC's root owns selection, keyboard roving,
// ids and the tab/panel ARIA pairing, and hands them to TabList, Tab and
// TabPanel through its contexts and collection. The parts wrap those RAC
// components directly (they are pattern-only, so they are dot parts, CCC-6):
// List (TabList), Tab, Panels (TabPanels), Panel (TabPanel).
import type { ReactElement, Ref } from 'react';
import {
  Tab as RACTab,
  TabList as RACTabList,
  TabPanel as RACTabPanel,
  TabPanels as RACTabPanels,
  Tabs as RACTabs,
  type TabListProps as RACTabListProps,
  type TabPanelProps as RACTabPanelProps,
  type TabPanelsProps as RACTabPanelsProps,
  type TabProps as RACTabProps,
  type TabsProps as RACTabsProps,
  type TabsRenderProps,
} from 'react-aria-components/Tabs';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';

/** Tabs' look as a recipe, one function per part (OD-1). */
export const tabsVariants = tv({
  slots: {
    root: 'flex gap-2 data-[orientation=horizontal]:flex-col',
    list: 'flex gap-1 border-border data-[orientation=horizontal]:border-b data-[orientation=vertical]:flex-col data-[orientation=vertical]:border-e',
    tab: [
      'inline-flex h-8 items-center px-3 text-sm text-fg-muted cursor-default rounded-base select-none',
      'transition-colors duration-fast data-hovered:text-fg data-selected:text-fg data-selected:bg-surface-2 data-disabled:opacity-disabled',
    ],
    panels: 'flex-1',
    panel: 'text-fg',
  },
});
const styles = tabsVariants();

export type TabsOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Tabs?: TabsOwnProps }
}

export interface TabsProps extends RACTabsProps, TabsOwnProps {
  /**
   * Classes added after the identity class `abmex-Tabs` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Tabs'
   */
  className?: RACTabsProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface TabsListProps<T extends object = object> extends RACTabListProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface TabsTabProps extends RACTabProps {
  ref?: Ref<HTMLDivElement>;
}
export interface TabsPanelsProps<T extends object = object> extends RACTabPanelsProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface TabsPanelProps extends RACTabPanelProps {
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Tabs');

function Root(input: TabsProps) {
  const { unstyled, className, ...props } = useDefaults('Tabs', input);
  return (
    <Scope value={{ unstyled }}>
      <RACTabs data-slot="tabs" {...props} className={composeClassName<TabsRenderProps>(className, unstyled, 'abmex-Tabs', () => styles.root())} />
    </Scope>
  );
}

/** `Tabs` (root) with `.List`, `.Tab`, `.Panels`, `.Panel`. */
export const Tabs = Object.assign(Root, {
  // Collection parts keep RAC's item type parameter.
  List: partOf<TabsListProps>(usePart, 'Tabs', 'List', RACTabList, { rac: true, defaults: styles.list() }) as <T extends object>(props: TabsListProps<T>) => ReactElement,
  Tab: partOf<TabsTabProps>(usePart, 'Tabs', 'Tab', RACTab, { rac: true, defaults: styles.tab() }),
  Panels: partOf<TabsPanelsProps>(usePart, 'Tabs', 'Panels', RACTabPanels, { rac: true, defaults: styles.panels() }) as <T extends object>(props: TabsPanelsProps<T>) => ReactElement,
  Panel: partOf<TabsPanelProps>(usePart, 'Tabs', 'Panel', RACTabPanel, { rac: true, defaults: styles.panel() }),
});
