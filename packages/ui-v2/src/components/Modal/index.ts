// CF-32: one entry per component (`@abmex/ui-v2/Modal`).
export { Modal, modalVariants } from './Modal';
export type { ModalProps, ModalOwnProps, ModalOverlaySlotProps } from './Modal';
// RAC's contexts for Modal, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { ModalContext } from 'react-aria-components/Modal';
