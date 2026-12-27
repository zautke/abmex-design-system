// CF-32: one entry per component (`@abmex/ui-v2/Tabs`). CF-05: compound and recipe.
export { Tabs, tabsVariants } from './Tabs';
export type { TabsProps, TabsOwnProps, TabsListProps, TabsTabProps, TabsPanelsProps, TabsPanelProps } from './Tabs';
// RAC's contexts for Tabs, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { TabListStateContext, TabsContext } from 'react-aria-components/Tabs';
