// CF-32: `@abmex/ui-v2/Collection`. RAC's Collection renders no element: it
// maps items to the parts of an ABMEX collection (ListBox, Menu, GridList,
// Table, Tree), so it is re-exported unchanged (contract section 5).
export { Collection } from 'react-aria-components/Collection';
export type { CollectionProps } from 'react-aria-components/Collection';
// RAC's collection-authoring API, re-exported unchanged (OD-4): for a custom collection component
// or renderer. `Section` is RAC's deprecated generic section; the ABMEX sections are the dot
// parts ListBox.Section, Menu.Section, GridList.Section and Tree.Section.
export { CollectionBuilder, createBranchComponent, createLeafComponent, DefaultCollectionRenderer } from 'react-aria-components/CollectionBuilder';
export type { CollectionRenderer } from 'react-aria-components/CollectionBuilder';
export { Section } from 'react-aria-components';
export type { SectionProps } from 'react-aria-components';
// RAC's contexts for Collection, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { CollectionRendererContext } from 'react-aria-components/CollectionBuilder';
