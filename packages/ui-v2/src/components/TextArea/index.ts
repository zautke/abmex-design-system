// CF-32: one entry per component (`@abmex/ui-v2/TextArea`).
export { TextArea, textAreaVariants } from './TextArea';
export type { TextAreaProps, TextAreaOwnProps } from './TextArea';
// RAC's contexts for TextArea, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { TextAreaContext } from 'react-aria-components/TextArea';
