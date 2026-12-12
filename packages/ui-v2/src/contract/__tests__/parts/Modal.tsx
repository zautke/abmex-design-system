// Docgen for Modal's parts (see ./docs.ts).
import { Modal, type ModalOverlayProps } from '../../../components/Modal/Modal';
import type { Part } from './docs';

/**
 * `Modal.Overlay` (RAC ModalOverlay): the backdrop behind a Modal, written around it. It owns the
 * overlay behaviour (`isDismissable`, `isKeyboardDismissDisabled`) and the open state; `className`
 * and `style` may be functions of RAC's render state. A Modal written alone renders this part itself.
 */
export const ModalOverlay = Modal.Overlay as Part<ModalOverlayProps, {
  /**
   * Classes added after the identity class `abmex-Modal-Overlay` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Modal-Overlay'
   */
  className?: ModalOverlayProps['className'];
}>;
