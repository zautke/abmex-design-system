// Docgen for Sheet's parts (see ./docs.ts).
import { Sheet, SheetTrigger as SheetTriggerExport, type SheetBackdropProps, type SheetContentProps, type SheetOverlayProps, type SheetTriggerProps } from '../../../components/Sheet/Sheet';
import type { Part } from './docs';

/**
 * `SheetTrigger` (RAC SheetTrigger, re-exported unchanged): renders no element. It pairs a
 * pressable trigger with the Sheet and owns the open state (`isOpen`, `defaultOpen`, `onOpenChange`).
 */
export const SheetTrigger = SheetTriggerExport as Part<SheetTriggerProps>;
/**
 * `Sheet.Overlay` (RAC SheetOverlay): the container written around `Sheet.Backdrop` and `Sheet`. It owns
 * the overlay behaviour (`position`, `swipeDirection`, `snapPoints`, `preventDismissal`) and the open
 * state. A Sheet written alone renders this part itself.
 */
export const SheetOverlay = Sheet.Overlay as Part<SheetOverlayProps, {
  /**
   * Classes added after the identity class `abmex-Sheet-Overlay` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sheet-Overlay'
   */
  className?: SheetOverlayProps['className'];
}>;
/**
 * `Sheet.Backdrop` (RAC SheetBackdrop): the backdrop behind the sheet. It renders only inside a
 * `Sheet.Overlay`; `swipeAnimation` names the keyframes that play while the sheet is swiped.
 */
export const SheetBackdrop = Sheet.Backdrop as Part<SheetBackdropProps, {
  /**
   * Classes added after the identity class `abmex-Sheet-Backdrop` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sheet-Backdrop'
   */
  className?: SheetBackdropProps['className'];
}>;
/**
 * `Sheet.Content` (RAC SheetContent): the scrollable content area of the sheet, a dialog
 * labelled by a Heading in the `title` slot or by `aria-label`. It renders only inside a Sheet.
 */
export const SheetContent = Sheet.Content as Part<SheetContentProps, {
  /**
   * Classes added after the identity class `abmex-Sheet-Content` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Sheet-Content'
   */
  className?: SheetContentProps['className'];
}>;
