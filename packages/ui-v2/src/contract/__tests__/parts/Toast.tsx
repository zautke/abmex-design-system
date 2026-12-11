// Docgen for Toast's parts (see ./docs.ts).
import {
  Toast,
  ToastRegion as ToastRegionExport,
  type ToastCloseProps,
  type ToastContentProps,
  type ToastDescriptionProps,
  type ToastListProps,
  type ToastRegionProps,
  type ToastTitleProps,
} from '../../../experimental/Toast/Toast';
import type { Part } from './docs';

/**
 * `ToastRegion` (RAC UNSTABLE_ToastRegion): the landmark that shows a ToastQueue's toasts,
 * portalled to the end of the body and reachable with F6. Its function child renders each
 * toast inside `ToastRegion.List`.
 */
export const ToastRegion = ToastRegionExport as Part<ToastRegionProps<object>>;
/**
 * `ToastRegion.List` (RAC UNSTABLE_ToastList): the ordered list of visible toasts. It renders
 * only inside a ToastRegion, which uses it for a function child.
 */
export const ToastList = ToastRegionExport.List as Part<ToastListProps<object>>;
/** `Toast.Content` (RAC UNSTABLE_ToastContent): holds the Title and Description. It renders only inside a Toast. */
export const ToastContent = Toast.Content as Part<ToastContentProps>;
/** `Toast.Title` (the ABMEX Text in RAC's `title` slot): the toast's message, which labels it. It renders inside a Toast.Content. */
export const ToastTitle = Toast.Title as Part<ToastTitleProps>;
/** `Toast.Description` (the ABMEX Text in RAC's `description` slot, muted and small): detail under the Title. It renders inside a Toast.Content. */
export const ToastDescription = Toast.Description as Part<ToastDescriptionProps>;
/**
 * `Toast.Close` (the ABMEX Button in RAC's `close` slot, ghost with a cross icon): dismisses the
 * toast; RAC gives it a localized "Close" label. It renders inside a Toast.
 */
export const ToastClose = Toast.Close as Part<ToastCloseProps>;
