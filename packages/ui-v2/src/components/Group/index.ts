// CF-32: one entry per component (`@abmex/ui-v2/Group`).
export { Group, groupVariants } from './Group';
export type { GroupProps, GroupOwnProps } from './Group';
// RAC's contexts for Group, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { GroupContext } from 'react-aria-components/Group';
