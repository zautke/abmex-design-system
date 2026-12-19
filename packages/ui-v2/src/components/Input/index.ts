// CF-32: one entry per component (`@abmex/ui-v2/Input`).
export { Input, inputVariants } from './Input';
export type { InputProps, InputOwnProps } from './Input';
// RAC's contexts for Input, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { InputContext } from 'react-aria-components/Input';
