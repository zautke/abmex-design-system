// React Aria's hooks examples for Popover, Dialog, Tooltip, PreviewTrigger,
// Disclosure and Toast, styled with ABMEX tokens (story support, not exported).
import { cloneElement, useMemo, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react';
import { mergeProps } from 'react-aria/mergeProps';
import { DismissButton, Overlay } from 'react-aria/Overlay';
import { FocusableProvider } from 'react-aria/private/interactions/useFocusable';
import { useButton } from 'react-aria/useButton';
import { useDialog, type AriaDialogProps } from 'react-aria/useDialog';
import { useDisclosure, type AriaDisclosureProps } from 'react-aria/useDisclosure';
import { useFocusRing } from 'react-aria/useFocusRing';
import { useFocusWithin } from 'react-aria/useFocusWithin';
import { useModalOverlay } from 'react-aria/useModalOverlay';
import { useOverlayPosition } from 'react-aria/useOverlayPosition';
import { useOverlayTrigger } from 'react-aria/useOverlayTrigger';
import { usePopover, type AriaPopoverProps } from 'react-aria/usePopover';
import { usePreviewTrigger, type AriaPreviewTriggerProps } from 'react-aria/usePreviewTrigger';
import { useToast, useToastRegion, type AriaToastProps, type AriaToastRegionProps } from 'react-aria/useToast';
import { useTooltip, useTooltipTrigger } from 'react-aria/useTooltipTrigger';
import { useDisclosureState } from 'react-stately/useDisclosureState';
import { useOverlayTriggerState, type OverlayTriggerProps, type OverlayTriggerState } from 'react-stately/useOverlayTriggerState';
import { ToastQueue, useToastQueue, type ToastState } from 'react-stately/useToastState';
import { useTooltipTriggerState, type TooltipTriggerProps, type TooltipTriggerState } from 'react-stately/useTooltipTriggerState';
import { Button } from './button';
import { Link } from './navigation';
import { look, useMark } from './shared';

export interface PopoverProps extends Omit<AriaPopoverProps, 'popoverRef'> {
  state: OverlayTriggerState;
  children: ReactNode;
  /** Set when the caller needs the popover element (usePreviewTrigger). */
  popoverRef?: RefObject<HTMLDivElement | null>;
  /** DOM props from a trigger hook (usePreviewTrigger's id and focus handlers). */
  domProps?: Record<string, unknown>;
  /** Leaves focus management to the content (a submenu manages its own). */
  disableFocusManagement?: boolean;
}

export function Popover({ state, children, popoverRef: outerRef, domProps, disableFocusManagement, ...props }: PopoverProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const popoverRef = outerRef ?? innerRef;
  const { popoverProps, underlayProps, placement } = usePopover({ ...props, popoverRef }, state);
  return (
    <Overlay disableFocusManagement={disableFocusManagement}>
      {!props.isNonModal && <div {...underlayProps} className="fixed inset-0" />}
      <div
        {...mergeProps(popoverProps, domProps)}
        {...useMark('usePopover')}
        ref={popoverRef}
        className={`${look.overlay} z-layer-dropdown p-3 ${look.mark}`}
        data-placement={placement}>
        {!props.isNonModal && <DismissButton onDismiss={state.close} />}
        {children}
        <DismissButton onDismiss={state.close} />
      </div>
    </Overlay>
  );
}

export interface PopoverTriggerProps extends OverlayTriggerProps {
  label: ReactNode;
  placement?: AriaPopoverProps['placement'];
  children: ReactElement;
}

/** A button that opens a popover holding a dialog (useOverlayTrigger wires the two). */
export function PopoverTrigger({ label, children, placement, ...props }: PopoverTriggerProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const state = useOverlayTriggerState(props);
  const { triggerProps, overlayProps } = useOverlayTrigger({ type: 'dialog' }, state, triggerRef);
  return (
    <>
      <FocusableProvider ref={triggerRef}><Button {...triggerProps}>{label}</Button></FocusableProvider>
      {state.isOpen && (
        <Popover state={state} triggerRef={triggerRef} placement={placement}>
          {cloneElement(children, overlayProps)}
        </Popover>
      )}
    </>
  );
}

export interface DialogProps extends AriaDialogProps {
  title?: ReactNode;
  children?: ReactNode;
}

export function Dialog({ title, children, ...props }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { dialogProps, titleProps } = useDialog(props, ref);
  return (
    <div {...dialogProps} {...useMark('useDialog')} ref={ref} className={`flex max-w-sm flex-col gap-3 rounded-base p-1 outline-none ${look.mark}`}>
      {title && <h3 {...titleProps} className="m-0 text-base font-medium">{title}</h3>}
      {children}
    </div>
  );
}

export interface ModalTriggerProps extends OverlayTriggerProps {
  label: ReactNode;
  /** Whether a press outside the modal closes it. */
  isDismissable?: boolean;
  children: (close: () => void) => ReactElement;
}

/** A button that opens a modal holding a dialog (useModalOverlay keeps focus inside). */
export function ModalTrigger({ label, children, isDismissable, ...props }: ModalTriggerProps) {
  const state = useOverlayTriggerState(props);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const { triggerProps, overlayProps } = useOverlayTrigger({ type: 'dialog' }, state, triggerRef);
  const { modalProps, underlayProps } = useModalOverlay({ isDismissable }, state, modalRef);
  return (
    <>
      <FocusableProvider ref={triggerRef}><Button {...triggerProps}>{label}</Button></FocusableProvider>
      {state.isOpen && (
        <Overlay>
          <div {...underlayProps} className="fixed inset-0 z-layer-modal grid place-items-center bg-backdrop">
            <div {...modalProps} ref={modalRef} className={`${look.overlay} p-5`}>
              {cloneElement(children(state.close), overlayProps)}
            </div>
          </div>
        </Overlay>
      )}
    </>
  );
}

/** The Dialog example: a modal dialog with a title, text and a close button. */
export function DialogExample(props: DialogProps & { isDismissable?: boolean; defaultOpen?: boolean }) {
  const { isDismissable, defaultOpen, ...dialogProps } = props;
  return (
    <ModalTrigger label="Open dialog" isDismissable={isDismissable} defaultOpen={defaultOpen}>
      {(close) => (
        <Dialog title="Enter your name" {...dialogProps}>
          <p className="m-0 text-sm text-fg-muted">The dialog takes focus when it opens and gives it back when it closes.</p>
          <Button onPress={close}>Close</Button>
        </Dialog>
      )}
    </ModalTrigger>
  );
}

/** The Popover example: a button opening a popover with a dialog inside. */
export function PopoverExample(props: Omit<PopoverTriggerProps, 'label' | 'children'>) {
  return (
    <PopoverTrigger label="Open popover" {...props}>
      <Dialog title="Help">
        <p className="m-0 text-sm text-fg-muted">For help accessing your account, contact support.</p>
      </Dialog>
    </PopoverTrigger>
  );
}

interface TooltipProps {
  state: TooltipTriggerState;
  triggerRef: RefObject<HTMLElement | null>;
  children?: ReactNode;
}

export function Tooltip({ state, triggerRef, children, ...props }: TooltipProps) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const { overlayProps } = useOverlayPosition({ placement: 'top', targetRef: triggerRef, overlayRef: tooltipRef, isOpen: state.isOpen, offset: 6 });
  const { tooltipProps } = useTooltip(props, state);
  const mark = useMark('useTooltip');
  if (!state.isOpen) return null;
  return (
    <Overlay>
      <div {...mergeProps(overlayProps, tooltipProps)} {...mark} ref={tooltipRef} className={`${look.overlay} z-layer-tooltip px-2 py-1 text-xs ${look.mark}`}>
        {children}
      </div>
    </Overlay>
  );
}

export interface TooltipTriggerExampleProps extends TooltipTriggerProps {
  /** The tooltip text. */
  tooltip?: string;
}

export function TooltipTrigger({ tooltip = 'Edit', ...props }: TooltipTriggerExampleProps) {
  const state = useTooltipTriggerState(props);
  const ref = useRef<HTMLButtonElement>(null);
  const { triggerProps, tooltipProps } = useTooltipTrigger(props, state, ref);
  return (
    <span {...useMark('useTooltipTrigger')} className={`inline-flex rounded-base ${look.mark}`}>
      {/* FocusableProvider hands the trigger props to the button's useButton. */}
      <FocusableProvider {...triggerProps} ref={ref}><Button>✎</Button></FocusableProvider>
      <Tooltip {...tooltipProps} state={state} triggerRef={ref}>{tooltip}</Tooltip>
    </span>
  );
}

export interface PreviewTriggerProps extends AriaPreviewTriggerProps {
  children?: ReactNode;
}

export function PreviewTrigger(props: PreviewTriggerProps) {
  const state = useTooltipTriggerState({ ...props, delay: props.delay ?? 600, closeDelay: props.closeDelay ?? 200 });
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const { triggerProps, popoverProps } = usePreviewTrigger({ ...props, triggerRef, popoverRef }, state);
  const { id, onFocusWithin, onBlurWithin } = popoverProps as typeof popoverProps & { onFocusWithin?: () => void; onBlurWithin?: () => void };
  const { focusWithinProps } = useFocusWithin({ onFocusWithin, onBlurWithin });
  // usePopover takes an overlay state; adapt the tooltip trigger state (it brings the open and close delays).
  const overlayState = useMemo<OverlayTriggerState>(
    () => ({ isOpen: state.isOpen, open: () => state.open(), close: () => state.close(), setOpen: (open) => (open ? state.open() : state.close()), toggle: () => (state.isOpen ? state.close() : state.open()), point: null, setPoint: () => {} }),
    [state],
  );
  return (
    <span {...useMark('usePreviewTrigger')} className={`inline-flex rounded-base ${look.mark}`}>
      <FocusableProvider {...triggerProps} ref={triggerRef}><Link href="#preview">React Aria</Link></FocusableProvider>
      {state.isOpen && (
        <Popover state={overlayState} triggerRef={triggerRef} popoverRef={popoverRef} isNonModal placement="bottom start" domProps={{ ...focusWithinProps, id }}>
          {props.children}
        </Popover>
      )}
    </span>
  );
}

export interface DisclosureProps extends AriaDisclosureProps {
  title?: ReactNode;
  children?: ReactNode;
}

export function Disclosure(props: DisclosureProps) {
  const state = useDisclosureState(props);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { buttonProps, panelProps } = useDisclosure(props, state, panelRef);
  const { buttonProps: pressProps } = useButton(buttonProps, buttonRef);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <div {...useMark('useDisclosure')} className={`w-72 rounded-base border border-border ${look.mark}`} data-expanded={state.isExpanded || undefined}>
      <h3 className="m-0 text-sm font-medium">
        <button
          {...mergeProps(pressProps, focusProps)}
          ref={buttonRef}
          className={`flex w-full items-center gap-2 bg-transparent px-3 py-2 text-start text-fg ${look.focusRing}`}
          data-focus-visible={isFocusVisible || undefined}>
          <span aria-hidden="true">{state.isExpanded ? '▾' : '▸'}</span>
          {props.title}
        </button>
      </h3>
      <div {...panelProps} ref={panelRef} className="px-3 pb-3 text-sm text-fg-muted">{props.children}</div>
    </div>
  );
}

export interface ToastRegionProps extends AriaToastRegionProps {
  state: ToastState<string>;
}

export function ToastRegion({ state, ...props }: ToastRegionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { regionProps } = useToastRegion(props, state, ref);
  return (
    <div {...regionProps} {...useMark('useToastRegion')} ref={ref} className={`flex flex-col gap-2 rounded-base outline-none ${look.mark}`}>
      {state.visibleToasts.map((toast) => <Toast key={toast.key} toast={toast} state={state} />)}
    </div>
  );
}

export function Toast({ state, ...props }: AriaToastProps<string> & { state: ToastState<string> }) {
  const ref = useRef<HTMLDivElement>(null);
  const { toastProps, contentProps, titleProps, closeButtonProps } = useToast(props, state, ref);
  return (
    <div {...toastProps} {...useMark('useToast')} ref={ref} className={`${look.overlay} flex w-72 items-center gap-3 px-3 py-2 outline-none ${look.mark}`}>
      <div {...contentProps} className="flex-1 text-sm">
        <div {...titleProps}>{props.toast.content}</div>
      </div>
      <FocusableProvider><Button {...closeButtonProps}>✕</Button></FocusableProvider>
    </div>
  );
}

export interface ToastExampleProps {
  /** Toasts shown at once; more wait in the queue. */
  maxVisibleToasts?: number;
  /** A toast already in the queue when the example renders. */
  initialToast?: string;
  /** Milliseconds before a toast closes by itself; none when unset. */
  timeout?: number;
}

/** The Toast example: a button that queues toasts, and the region that shows them. */
export function ToastExample({ maxVisibleToasts = 3, initialToast, timeout }: ToastExampleProps) {
  // The queue is made once, already holding the initial toast, so the server and client render the same.
  const [queue] = useState(() => {
    const q = new ToastQueue<string>({ maxVisibleToasts });
    if (initialToast) q.add(initialToast);
    return q;
  });
  const state = useToastQueue(queue);
  return (
    <div className="flex flex-col items-start gap-3">
      <Button onPress={() => state.add(`Toast ${state.visibleToasts.length + 1}`, { timeout })}>Show toast</Button>
      {state.visibleToasts.length > 0 && <ToastRegion state={state} aria-label="Notifications" />}
    </div>
  );
}
