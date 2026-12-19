// CF-32: one entry per component (`@abmex/ui-v2/Heading`).
export { Heading, headingVariants } from './Heading';
export type { HeadingProps, HeadingOwnProps } from './Heading';
// RAC's contexts for Heading, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { HeadingContext } from 'react-aria-components/Heading';
