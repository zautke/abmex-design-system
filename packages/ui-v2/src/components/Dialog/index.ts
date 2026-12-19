// CF-32: one entry per component (`@abmex/ui-v2/Dialog`). CF-05: compound, recipe, and RAC's element-less DialogTrigger.
export { Dialog, dialogVariants, DialogTrigger } from './Dialog';
export type { DialogProps, DialogOwnProps, DialogTitleProps, DialogDescriptionProps, DialogCloseProps, DialogTriggerProps } from './Dialog';
// RAC's contexts for Dialog, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { DialogContext, OverlayTriggerStateContext } from 'react-aria-components/Dialog';
