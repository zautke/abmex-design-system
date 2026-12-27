// Modal: RAC Modal and ModalOverlay. Two forms, both RAC's own:
// - `<Modal>` alone renders its ModalOverlay itself. Overlay behaviour (isOpen, onOpenChange,
//   isDismissable, isKeyboardDismissDisabled) is set on Modal and passed to the overlay, which
//   `slotProps.overlay` configures (OD-2); `className`, `style`, `render` and `children` are the
//   modal box's.
// - `<Modal.Overlay><Modal /></Modal.Overlay>` (RAC's `<ModalOverlay><Modal>`): the overlay is the
//   consumer's element, with RAC's own props (`className` and `style` as functions of the render
//   state, `render`); Modal then renders the box only and every prop it gets is the box's.
// Inside a DialogTrigger both forms read OverlayTriggerStateContext.
import { createContext, useContext, type HTMLAttributes, type Ref } from 'react';
import { Modal as RACModal, ModalOverlay as RACModalOverlay, type ModalOverlayProps as RACModalOverlayProps, type ModalRenderProps } from 'react-aria-components/Modal';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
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

export interface ModalProps extends RACModalOverlayProps, ModalOwnProps {
  /**
   * Classes added after the identity class `abmex-Modal` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Modal'
   */
  className?: RACModalOverlayProps['className'];
  ref?: Ref<HTMLDivElement>;
  /**
   * The backdrop Modal renders when it is not inside a `Modal.Overlay` (RAC ModalOverlay): an object or a
   * function of RAC's modal render state. Ignored inside a `Modal.Overlay`, which takes these props itself.
   */
  slotProps?: { overlay?: SlotPropsValue<ModalOverlaySlotProps, ModalRenderProps> };
}

export interface ModalOverlayProps extends RACModalOverlayProps, ModalOwnProps {
  /**
   * Classes added after the identity class `abmex-Modal-Overlay` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Modal-Overlay'
   */
  className?: RACModalOverlayProps['className'];
  ref?: Ref<HTMLDivElement>;
}

/** Set by Modal.Overlay for the Modal it wraps; a Modal resets it, so a modal nested in its content starts again. */
const OverlayScope = createContext<StyleContract | null>(null);

function Root(input: ModalProps) {
  const scope = useContext(OverlayScope);
  const { unstyled = scope?.unstyled, className, style, children, ref, render, slotProps, ...rest } = useDefaults('Modal', input);
  const overlaySlot = slotProps?.overlay;
  // In a Modal.Overlay every remaining prop is the box's (RAC warns about overlay props placed here).
  const box = (
    <RACModal {...(scope ? rest : undefined)} data-slot="modal" ref={ref} style={style} render={render} className={composeClassName<ModalRenderProps>(className, unstyled, 'abmex-Modal', () => styles.modal())}>
      {composeRenderProps(children, (content) => <OverlayScope value={null}>{content}</OverlayScope>)}
    </RACModal>
  );
  if (scope) return box;
  return (
    <RACModalOverlay
      {...rest}
      data-slot="modal-overlay"
      className={cn('abmex-Modal-Overlay', !unstyled && styles.overlay())}
      render={overlaySlot ? (domProps, state) => <div {...mergeSlotProps(domProps as ModalOverlaySlotProps, overlaySlot, state)} /> : undefined}
    >
      {box}
    </RACModalOverlay>
  );
}

/** RAC ModalOverlay as a part: the backdrop, written by the consumer around `Modal`. It owns the overlay behaviour and the open state. */
function Overlay(input: ModalOverlayProps) {
  const { unstyled, className, children, ...props } = useDefaults('Modal', input);
  return (
    <RACModalOverlay data-slot="modal-overlay" {...props} className={composeClassName<ModalRenderProps>(className, unstyled, 'abmex-Modal-Overlay', () => styles.overlay())}>
      {composeRenderProps(children, (content) => <OverlayScope value={{ unstyled }}>{content}</OverlayScope>)}
    </RACModalOverlay>
  );
}

/** `Modal` (the box) with `.Overlay` (RAC ModalOverlay). `Modal` alone renders its own overlay. */
export const Modal = Object.assign(Root, { Overlay });
/** `Modal.Overlay` under RAC's name. */
export const ModalOverlay = Modal.Overlay;
