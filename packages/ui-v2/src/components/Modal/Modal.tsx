// Modal: an atom on RAC Modal. RAC renders a modal inside a ModalOverlay; the
// consumer never writes the overlay, so it is an internally rendered part,
// configured through `slotProps.overlay` (OD-2). Overlay behaviour (isOpen,
// onOpenChange, isDismissable, isKeyboardDismissDisabled) is RAC's and is set
// on Modal, which passes it to RAC's ModalOverlay; inside a DialogTrigger both
// read OverlayTriggerStateContext. `className`, `style` and `children` are the
// modal box's.
import type { HTMLAttributes, Ref } from 'react';
import { Modal as RACModal, ModalOverlay as RACModalOverlay, type ModalOverlayProps as RACModalOverlayProps, type ModalRenderProps } from 'react-aria-components/Modal';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, mergeSlotProps, useDefaults, type SlotPropsValue, type StyleContract } from '../../contract/contract';

/** Modal's look as a recipe: `overlay` is the backdrop, `modal` the box (OD-1). */
export const modalVariants = tv({
  slots: {
    overlay: 'fixed inset-0 z-layer-modal flex items-center justify-center p-4 bg-backdrop entering:animate-in entering:fade-in exiting:animate-out exiting:fade-out entering:animation-duration-fast exiting:animation-duration-fast entering:ease-base exiting:ease-base',
    modal: 'max-h-full w-full max-w-lg overflow-auto rounded-base border border-border bg-overlay text-fg shadow-overlay outline-none entering:animate-in entering:fade-in exiting:animate-out exiting:fade-out entering:zoom-in-90 exiting:zoom-out-90 entering:animation-duration-fast exiting:animation-duration-fast entering:ease-base exiting:ease-base',
  },
});
const styles = modalVariants();

export type ModalOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Modal?: ModalOwnProps }
}

/** DOM props for the backdrop element. */
export type ModalOverlaySlotProps = HTMLAttributes<HTMLDivElement>;

export interface ModalProps extends Omit<RACModalOverlayProps, 'render'>, ModalOwnProps {
  /**
   * Classes added after the identity class `abmex-Modal` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Modal'
   */
  className?: RACModalOverlayProps['className'];
  ref?: Ref<HTMLDivElement>;
  /** The internally rendered backdrop (RAC ModalOverlay): an object or a function of RAC's modal render state. */
  slotProps?: { overlay?: SlotPropsValue<ModalOverlaySlotProps, ModalRenderProps> };
}

export function Modal(input: ModalProps) {
  const { unstyled, className, style, children, ref, slotProps, ...overlay } = useDefaults('Modal', input);
  const overlaySlot = slotProps?.overlay;
  return (
    <RACModalOverlay
      {...overlay}
      data-slot="modal-overlay"
      className={cn('abmex-Modal-Overlay', !unstyled && styles.overlay())}
      render={overlaySlot ? (domProps, state) => <div {...mergeSlotProps(domProps as ModalOverlaySlotProps, overlaySlot, state)} /> : undefined}
    >
      <RACModal data-slot="modal" ref={ref} style={style} className={composeClassName<ModalRenderProps>(className, unstyled, 'abmex-Modal', () => styles.modal())}>
        {children}
      </RACModal>
    </RACModalOverlay>
  );
}
