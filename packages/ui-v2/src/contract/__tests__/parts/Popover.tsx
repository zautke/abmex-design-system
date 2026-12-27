// Docgen for Popover's companion export (see ./docs.ts).
import { Popover, PreviewTrigger as PreviewTriggerExport, type PopoverArrowProps, type PreviewTriggerProps } from '../../../components/Popover';
import type { Part } from './docs';

/**
 * `PreviewTrigger` (RAC PreviewTrigger, re-exported unchanged): renders no element. It opens
 * its Popover on hover, focus or long press of its trigger (a Link or Button), after `delay`;
 * unlike a Tooltip, the Popover may hold interactive content.
 */
export const PreviewTrigger = PreviewTriggerExport as Part<PreviewTriggerProps>;
/**
 * `Popover.Arrow` (RAC OverlayArrow): the arrow pointing from a Popover to its trigger. Write it as
 * the Popover's first child. RAC positions it and sets `data-placement` to the resolved side, which
 * the default look follows; children replace the default arrow shape.
 */
export const OverlayArrow = Popover.Arrow as Part<PopoverArrowProps, {
  /**
   * Classes added after the identity class `abmex-Popover-Arrow` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Popover-Arrow'
   */
  className?: PopoverArrowProps['className'];
}>;
