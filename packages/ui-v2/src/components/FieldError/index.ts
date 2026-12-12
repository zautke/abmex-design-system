// CF-32: one entry per component (`@abmex/ui-v2/FieldError`).
export { FieldError, fieldErrorVariants } from './FieldError';
export type { FieldErrorProps, FieldErrorOwnProps } from './FieldError';
// RAC's contexts for FieldError, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { FieldErrorContext } from 'react-aria-components/FieldError';
