// CF-32: one entry per component (`@abmex/ui-v2/Link`).
export { Link, linkVariants } from './Link';
export type { LinkProps, LinkOwnProps } from './Link';
// RAC's contexts for Link, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { LinkContext } from 'react-aria-components/Link';
