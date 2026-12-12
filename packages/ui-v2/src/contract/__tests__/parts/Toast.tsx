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
export const ToastRegion = ToastRegionExport as Part<ToastRegionProps<object>, {
  /**
   * Classes added after the identity class `abmex-Toast-Region` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Toast-Region'
   */
  className?: ToastRegionProps<object>['className'];
}>;
/**
 * `ToastRegion.List` (RAC UNSTABLE_ToastList): the ordered list of visible toasts. It renders
 * only inside a ToastRegion, which uses it for a function child.
 */
export const ToastList = ToastRegionExport.List as Part<ToastListProps<object>, {
  /**
   * Classes added after the identity class `abmex-Toast-List` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Toast-List'
   */
  className?: ToastListProps<object>['className'];
}>;
/** `Toast.Content` (RAC UNSTABLE_ToastContent): holds the Title and Description. It renders only inside a Toast. */
export const ToastContent = Toast.Content as Part<ToastContentProps, {
  /**
   * Classes added after the identity class `abmex-Toast-Content` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Toast-Content'
   */
  className?: ToastContentProps['className'];
}>;
/** `Toast.Title` (the ABMEX Text in RAC's `title` slot): the toast's message, which labels it. It renders inside a Toast.Content. */
export const ToastTitle = Toast.Title as Part<ToastTitleProps, {
  /**
   * Classes added after the identity class `abmex-Toast-Title` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Toast-Title'
   */
  className?: ToastTitleProps['className'];
}>;
/** `Toast.Description` (the ABMEX Text in RAC's `description` slot, muted and small): detail under the Title. It renders inside a Toast.Content. */
export const ToastDescription = Toast.Description as Part<ToastDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-Toast-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Toast-Description'
   */
  className?: ToastDescriptionProps['className'];
}>;
/**
 * `Toast.Close` (the ABMEX Button in RAC's `close` slot, ghost with a cross icon): dismisses the
 * toast; RAC gives it a localized "Close" label. It renders inside a Toast.
 */
export const ToastClose = Toast.Close as Part<ToastCloseProps, {
  /**
   * Classes added after the identity class `abmex-Toast-Close` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Toast-Close'
   */
  className?: ToastCloseProps['className'];
}>;
