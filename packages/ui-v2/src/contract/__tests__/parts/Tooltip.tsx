// Docgen for Tooltip's companion export (see ./docs.ts).
import { Tooltip, TooltipTrigger as TooltipTriggerExport, type TooltipArrowProps, type TooltipTriggerProps } from '../../../components/Tooltip/Tooltip';
import type { Part } from './docs';

/**
 * `TooltipTrigger` (RAC TooltipTrigger, re-exported unchanged): renders no element. It pairs
 * a focusable trigger with its Tooltip and shows the Tooltip on hover or focus after `delay`.
 */
export const TooltipTrigger = TooltipTriggerExport as Part<TooltipTriggerProps>;
/**
 * `Tooltip.Arrow` (RAC OverlayArrow): the arrow pointing from a Tooltip to its trigger. Write it as
 * the Tooltip's first child and give the Tooltip an `offset`. RAC positions it and sets
 * `data-placement` to the resolved side, which the default look follows.
 */
export const OverlayArrow = Tooltip.Arrow as Part<TooltipArrowProps, {
  /**
   * Classes added after the identity class `abmex-Tooltip-Arrow` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Tooltip-Arrow'
   */
  className?: TooltipArrowProps['className'];
}>;
