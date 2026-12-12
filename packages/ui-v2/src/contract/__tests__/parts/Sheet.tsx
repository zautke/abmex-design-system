// Docgen for Sheet's parts (see ./docs.ts).
import { Sheet, SheetTrigger as SheetTriggerExport, type SheetContentProps, type SheetTriggerProps } from '../../../components/Sheet/Sheet';
import type { Part } from './docs';

/**
 * `SheetTrigger` (RAC SheetTrigger, re-exported unchanged): renders no element. It pairs a
 * pressable trigger with the Sheet and owns the open state (`isOpen`, `defaultOpen`, `onOpenChange`).
 */
export const SheetTrigger = SheetTriggerExport as Part<SheetTriggerProps>;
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
