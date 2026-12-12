// CF-32: one entry per component (`@abmex/ui-v2/Header`).
export { Header, headerVariants } from './Header';
export type { HeaderProps, HeaderOwnProps } from './Header';
// RAC's contexts for Header, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { HeaderContext } from 'react-aria-components/Header';
