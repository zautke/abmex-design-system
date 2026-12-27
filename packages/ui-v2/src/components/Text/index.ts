// CF-32: one entry per component (`@abmex/ui-v2/Text`).
export { Text, textVariants } from './Text';
export type { TextProps, TextOwnProps } from './Text';
// RAC's contexts for Text, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { TextContext } from 'react-aria-components/Text';
