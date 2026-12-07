// Dialog — a modal dialog. Compound over the engine's Modal (React Aria
// DialogTrigger + ModalOverlay + Dialog): focus moves in on open, is contained
// while open and returns to the trigger on close; Escape closes; the overlay
// renders in a portal on the `layer-modal` stacking layer (`z-layer-modal`).
import { useId, useLayoutEffect, useState } from 'react';
import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';
import { Modal } from '@heroui/react';
import { mergePartProps } from '../../primitives/foundation/contract';
import { cn } from '../../utils/cn';
import { createCompound } from '../../internal/compound';
import type { CompoundContract } from '../../internal/compound';

export type DialogPart = 'trigger' | 'overlay' | 'content' | 'header' | 'footer' | 'title' | 'description' | 'close';

export interface DialogProps extends CompoundContract<DialogPart> {
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

interface PartBase { className?: string; style?: CSSProperties; children?: ReactNode }
export interface DialogTriggerProps extends PartBase, Omit<HTMLAttributes<HTMLButtonElement>, 'children'> { ref?: Ref<HTMLButtonElement>; disabled?: boolean }
export interface DialogContentProps extends PartBase {
  /** Close when the user presses outside the dialog. Default true. */
  dismissable?: boolean;
  /** Accessible name when the dialog has no `Dialog.Title`. */
  'aria-label'?: string;
  /** Render the corner close button. Default true. */
  closeButton?: boolean;
}
export type DialogHeaderProps = PartBase & HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> };
export type DialogFooterProps = DialogHeaderProps;
export type DialogTitleProps = PartBase & HTMLAttributes<HTMLHeadingElement> & { ref?: Ref<HTMLHeadingElement> };
export type DialogDescriptionProps = PartBase & HTMLAttributes<HTMLParagraphElement> & { ref?: Ref<HTMLParagraphElement> };
export interface DialogCloseProps extends PartBase {
  /** Accessible name; defaults to "Close" when there is no visible text. */
  'aria-label'?: string;
}

const { Context, useCompound, partProps } = createCompound<DialogPart, { descriptionId: string; described: boolean; setDescribed: (on: boolean) => void }>('Dialog');

function DialogRoot({ open, defaultOpen, onOpenChange, unstyled, slotProps, children }: DialogProps) {
  const descriptionId = useId();
  const [described, setDescribed] = useState(false);
  return (
    <Context value={{ unstyled, slotProps, descriptionId, described, setDescribed }}>
      <Modal isOpen={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>{children}</Modal>
    </Context>
  );
}

function Trigger({ disabled, ...own }: DialogTriggerProps) {
  const props = partProps(useCompound('Trigger'), 'trigger', own,
    'inline-flex items-center justify-center gap-2 rounded-base border border-border px-3 py-2 text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50');
  return <Modal.Trigger render={(engine) => <button {...mergePartProps(engine, props)} type="button" disabled={disabled} role={undefined} />} />;
}

function Content({ dismissable = true, closeButton = true, children, 'aria-label': ariaLabel, ...own }: DialogContentProps) {
  const ctx = useCompound('Content');
  const { className: overlayClass, ...overlay } = partProps(ctx, 'overlay', {}, 'bg-backdrop');
  const { className, style, ...content } = partProps(ctx, 'content', own,
    'grid w-full gap-4 rounded-base border border-border bg-overlay p-6 text-fg shadow-overlay');
  return (
    <Modal.Backdrop isDismissable={dismissable} className={cn('z-layer-modal', overlayClass)} {...overlay}>
      <Modal.Container>
        <Modal.Dialog className={className} style={style} aria-label={ariaLabel} aria-describedby={ctx.described ? ctx.descriptionId : undefined} {...content}>
          {children}
          {closeButton ? <Close /> : null}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

function Header(own: DialogHeaderProps) {
  return <div {...partProps(useCompound('Header'), 'header', own, 'flex flex-col gap-1.5 text-start')} />;
}

function Footer(own: DialogFooterProps) {
  return <div {...partProps(useCompound('Footer'), 'footer', own, 'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end')} />;
}

function Title(own: DialogTitleProps) {
  return <Modal.Heading {...partProps(useCompound('Title'), 'title', own, 'text-lg font-semibold text-fg-strong')} />;
}

function Description(own: DialogDescriptionProps) {
  const ctx = useCompound('Description');
  const { setDescribed } = ctx;
  useLayoutEffect(() => { setDescribed(true); return () => setDescribed(false); }, [setDescribed]);
  return <p {...partProps(ctx, 'description', own, 'text-sm text-fg-muted')} id={ctx.descriptionId} />;
}

function Close({ children, 'aria-label': ariaLabel, ...own }: DialogCloseProps) {
  const props = partProps(useCompound('Close'), 'close', own, 'text-fg-muted');
  return <Modal.CloseTrigger {...props} aria-label={ariaLabel ?? (children ? undefined : 'Close')}>{children}</Modal.CloseTrigger>;
}

/** Modal dialog: `Dialog.Trigger`, `.Content`, `.Header`, `.Title`, `.Description`, `.Footer`, `.Close`. */
export const Dialog = Object.assign(DialogRoot, { Trigger, Content, Header, Footer, Title, Description, Close });
