// Docgen for Dialog's parts (see ./docs.ts).
import { Dialog, DialogTrigger as DialogTriggerExport, type DialogCloseProps, type DialogDescriptionProps, type DialogTitleProps, type DialogTriggerProps } from '../../../components/Dialog/Dialog';
import type { Part } from './docs';

/**
 * `DialogTrigger` (RAC DialogTrigger, re-exported unchanged): renders no element. It pairs
 * a pressable trigger (an ABMEX Button) with the Modal or Popover holding the Dialog, and
 * owns the open state (`isOpen`, `defaultOpen`, `onOpenChange`).
 */
export const DialogTrigger = DialogTriggerExport as Part<DialogTriggerProps>;
/**
 * `Dialog.Title` (the ABMEX Heading in RAC's `title` slot): the dialog's heading. It renders
 * inside a Dialog, which labels itself by it (`aria-labelledby`).
 */
export const DialogTitle = Dialog.Title as Part<DialogTitleProps, {
  /**
   * Classes added after the identity class `abmex-Dialog-Title` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Dialog-Title'
   */
  className?: DialogTitleProps['className'];
}>;
/**
 * `Dialog.Description` (the ABMEX Text, muted): the explanation under the title. It renders
 * inside a Dialog.
 */
export const DialogDescription = Dialog.Description as Part<DialogDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-Dialog-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Dialog-Description'
   */
  className?: DialogDescriptionProps['className'];
}>;
/**
 * `Dialog.Close` (the ABMEX Button in RAC's `close` slot): closes the Dialog's overlay when
 * pressed. It renders inside a Dialog; outline by default, any Button variant applies.
 */
export const DialogClose = Dialog.Close as Part<DialogCloseProps, {
  /**
   * Classes added after the identity class `abmex-Dialog-Close` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Dialog-Close'
   */
  className?: DialogCloseProps['className'];
}>;
