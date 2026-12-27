// Tabs: a compound with dot parts on RAC Tabs; the folder look composes Button and Glyph for its scroll
// buttons (TabStrip), and everything else is RAC's. RAC's root owns selection, keyboard roving,
// ids and the tab/panel ARIA pairing, and hands them to TabList, Tab and
// TabPanel through its contexts and collection. The parts wrap those RAC
// components directly (they are pattern-only, so they are dot parts, CCC-6):
// List (TabList), Tab, Panels (TabPanels), Panel (TabPanel). `variant="folder"`, the tab bar carried over from
// @abmex/ui v1, puts RAC's TabList in a scrolling strip (TabStrip).
import { Children, useMemo, type ReactElement, type Ref } from 'react';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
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
import { cn, composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { TabStrip } from './TabStrip';

/** Tabs' look as a recipe, one function per part (OD-1). */
export const tabsVariants = tv({
  slots: {
    root: 'flex',
    list: 'flex',
    tab: 'inline-flex items-center text-sm cursor-default select-none transition-colors duration-fast disabled:opacity-disabled',
    panels: 'flex-1',
    panel: 'text-fg',
    // Rendered by the folder look only.
    strip: '',
    scroller: '',
    scrollButton: '',
    label: '',
  },
  variants: {
    variant: {
      plain: {
        root: 'gap-2 orientation-horizontal:flex-col',
        list: 'gap-1 border-border orientation-horizontal:border-b orientation-vertical:flex-col orientation-vertical:border-e',
        tab: 'px-3 text-fg-muted rounded-base hover:text-fg selected:text-fg selected:bg-surface-2',
      },
      // The folder's colour frames the pane on its open sides; the strip is the closed side.
      folder: {
        root: 'min-h-0 min-w-0 flex-col bg-folder p-1.5 pt-0',
        strip: 'flex items-end pt-1.5',
        // isolate: the selected tab's stacking stays inside the strip.
        scroller: 'mask-fade isolate min-w-0 flex-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] motion-safe:scroll-smooth',
        // Over the ghost Button's look: a mark on the strip, with no ground of its own.
        scrollButton: 'p-0 text-fg-sage hover:bg-transparent hover:text-fg pressed:bg-transparent',
        // As wide as its tabs; the padding holds the end tabs' feet, which the scroller would clip.
        list: 'w-max items-end px-(--tab-flare)',
        tab: [
          // The scroll margin is the fade's length, so a tab scrolled into view is not under it. The focus ring is
          // drawn inside the tab, always: outside, the strip would clip it.
          'relative min-w-28 max-w-60 shrink-0 scroll-mx-8 rounded-t-tab-flare text-fg-sage -outline-offset-2',
          'not-selected:hover:bg-paper/50 not-selected:hover:text-fg selected:tab-folder selected:z-layer-sticky selected:text-fg-strong forced-colors:selected:text-[HighlightText]',
          // Hairline between two inactive tabs.
          'not-selected:before:absolute not-selected:before:inset-y-2.5 not-selected:before:start-0 not-selected:before:border-s',
          'not-selected:before:border-folder-edge first:not-selected:before:hidden [[data-selected]+&]:before:hidden',
        ],
        label: 'min-w-0 truncate',
        panels: 'flex min-h-0 min-w-0 flex-col',
        // data-inert, not the inert variant: that one also matches a panel inside an inert page (behind a modal).
        panel: 'min-h-0 min-w-0 flex-1 rounded-base bg-paper shadow-surface data-inert:hidden',
      },
    },
    density: {
      compact: { tab: 'h-8', scrollButton: 'size-8' },
      comfortable: { tab: 'h-9', scrollButton: 'size-9' },
    },
  },
  compoundVariants: [
    { variant: 'folder', density: 'compact', class: { tab: 'px-2' } },
    { variant: 'folder', density: 'comfortable', class: { tab: 'px-2.5' } },
  ],
  defaultVariants: { variant: 'plain', density: 'compact' },
});

export interface TabsOwnProps extends StyleContract {
  /**
   * `folder` draws the tabs as paper sheets on a folder strip, with the panel as the paper they open:
   * the strip scrolls inside itself when the tabs do not fit, a tab's text ends in an ellipsis at its
   * widest, and a panel kept mounted with `shouldForceMount` is hidden while it is not selected.
   * It is a horizontal look: with `orientation="vertical"` the tabs are drawn `plain`.
   * @default 'plain'
   */
  variant?: 'plain' | 'folder';
  /**
   * Height of the tabs: `compact` is 2rem, `comfortable` 2.25rem. The text size is the same in both.
   * @default 'compact'
   */
  density?: 'compact' | 'comfortable';
}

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
export interface TabsListProps<T = object> extends RACTabListProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface TabsTabProps extends RACTabProps {
  ref?: Ref<HTMLDivElement>;
}
export interface TabsPanelsProps<T = object> extends RACTabPanelsProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface TabsPanelProps extends RACTabPanelProps {
  ref?: Ref<HTMLDivElement>;
}

type Scope = StyleContract & Required<Pick<TabsOwnProps, 'variant' | 'density'>>;
const [ScopeContext, usePart] = createCompoundContext<Scope>('Tabs');

function Root(input: TabsProps) {
  const { unstyled, variant = 'plain', density = 'compact', className, ...props } = useDefaults('Tabs', input);
  const scope = useMemo(
    () => ({ unstyled, density, variant: props.orientation === 'vertical' ? 'plain' as const : variant }),
    [unstyled, density, variant, props.orientation],
  );
  return (
    <ScopeContext value={scope}>
      <RACTabs
        data-slot="tabs"
        {...props}
        className={composeClassName<TabsRenderProps>(className, unstyled, 'abmex-Tabs', () => tabsVariants(scope).root())}
      />
    </ScopeContext>
  );
}

const ListPart = partOf<TabsListProps, Scope>(usePart, 'Tabs', 'List', RACTabList, { rac: true, defaults: (scope) => tabsVariants(scope).list() });

function List(props: TabsListProps) {
  const scope = usePart('List');
  const list = <ListPart {...props} />;
  if (scope.variant !== 'folder') return list;
  const styles = tabsVariants(scope);
  const classes = scope.unstyled ? undefined : { strip: styles.strip(), scroller: styles.scroller(), scrollButton: styles.scrollButton() };
  return <TabStrip classes={classes}>{list}</TabStrip>;
}

const TabPart = partOf<TabsTabProps, Scope>(usePart, 'Tabs', 'Tab', RACTab, { rac: true, defaults: (scope) => tabsVariants(scope).tab() });

function Tab(props: TabsTabProps) {
  const scope = usePart('Tab');
  if (scope.variant !== 'folder') return <TabPart {...props} />;
  // The tab is a flex row whose feet hang outside it, so it cannot clip its own text: text gets an element that can.
  const children = composeRenderProps(props.children, (content) => {
    const parts = Children.toArray(content);
    if (!parts.length || !parts.every((part) => typeof part === 'string' || typeof part === 'number')) return content;
    const text = parts.join('');
    return <span data-slot="tabs-label" title={text} className={cn('abmex-Tabs-Label', !scope.unstyled && tabsVariants(scope).label())}>{text}</span>;
  });
  return <TabPart {...props}>{children}</TabPart>;
}

/** `Tabs` (root) with `.List`, `.Tab`, `.Panels`, `.Panel`. */
export const Tabs = Object.assign(Root, {
  // Collection parts keep RAC's item type parameter.
  List: Object.assign(List, { displayName: 'Tabs.List' }) as <T>(props: TabsListProps<T>) => ReactElement,
  Tab: Object.assign(Tab, { displayName: 'Tabs.Tab' }),
  Panels: partOf<TabsPanelsProps, Scope>(usePart, 'Tabs', 'Panels', RACTabPanels, { rac: true, defaults: (scope) => tabsVariants(scope).panels() }) as <T>(props: TabsPanelsProps<T>) => ReactElement,
  Panel: partOf<TabsPanelProps, Scope>(usePart, 'Tabs', 'Panel', RACTabPanel, { rac: true, defaults: (scope) => tabsVariants(scope).panel() }),
});
