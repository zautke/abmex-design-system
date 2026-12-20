// Toast: compounds on RAC's toast pattern, which RAC 1.23.0 still ships under
// UNSTABLE_ names (UNSTABLE_ToastRegion, UNSTABLE_ToastList, UNSTABLE_Toast,
// UNSTABLE_ToastContent, UNSTABLE_ToastQueue). ABMEX gives them stable names in
// RAC's structure. Lifecycle alpha: it ships only from
// `@abmex/ui-v2/experimental/Toast` (GOVERNANCE.md: alpha = exported under
// /experimental) until RAC stabilises the pattern and the CF-17 transition
// promotes it to the normal entry.
//
// - ToastQueue   RAC's queue, re-exported: add, close, pause, resume, subscribe
// - ToastRegion  RAC ToastRegion: the landmark, portalled to document.body
//                while a toast is visible; `.List` is RAC ToastList
//
// One component, one manifest: the identity of every element is Toast's
// (`toast-region`, `abmex-Toast-Region`, `toast-list`, `abmex-Toast-List`),
// whichever of the two compounds renders it.
// - Toast        RAC Toast, one queued toast; `.Content` is RAC ToastContent,
//                `.Title` and `.Description` are the ABMEX Text in RAC's
//                "title" and "description" slots (they label and describe the
//                toast), `.Close` is the ABMEX Button in RAC's "close" slot
import type { ComponentProps, CSSProperties, ReactElement, ReactNode, Ref } from 'react';
import {
  UNSTABLE_Toast as RACToast,
  UNSTABLE_ToastContent as RACToastContent,
  UNSTABLE_ToastList as RACToastList,
  UNSTABLE_ToastRegion as RACToastRegion,
  type QueuedToast,
  type ToastListProps as RACToastListProps,
  type ToastProps as RACToastProps,
  type ToastRegionProps as RACToastRegionProps,
  type ToastRegionRenderProps,
  type ToastRenderProps,
} from 'react-aria-components/Toast';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, mergeClassName, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../../components/Button/Button';
import { Text, type TextProps } from '../../components/Text/Text';

export { UNSTABLE_ToastQueue as ToastQueue } from 'react-aria-components/Toast';
export type { QueuedToast, ToastOptions, ToastState } from 'react-aria-components/Toast';

/** The look of both compounds as one recipe, one function per part (OD-1). */
export const toastVariants = tv({
  slots: {
    region: 'fixed bottom-4 end-4 z-layer-toast outline-none',
    list: 'm-0 flex list-none flex-col gap-2 p-0',
    toast: [
      'flex w-80 items-start gap-3 rounded-base border border-border bg-overlay p-3 text-fg shadow-overlay outline-none',
      // RAC's Toast has no entering/exiting state (it animates with view transitions), so the
      // toast animates in on mount with tw-animate-css, timed by motion tokens.
      'animate-in fade-in slide-in-from-bottom-2 animation-duration-base ease-base',
      'focus-visible:outline-solid focus-visible:outline-focus focus-visible:outline-(length:--ring-width) focus-visible:outline-offset-(--ring-offset)',
    ],
    content: 'flex min-w-0 flex-1 flex-col gap-1',
    title: 'text-sm font-medium',
    description: '',
    close: 'shrink-0',
  },
});
const styles = toastVariants();

export type ToastRegionOwnProps = StyleContract;
export type ToastOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults {
    ToastRegion?: ToastRegionOwnProps;
    Toast?: ToastOwnProps;
  }
}

export interface ToastRegionProps<T> extends RACToastRegionProps<T>, ToastRegionOwnProps {
  /**
   * Classes added after the identity class `abmex-Toast-Region` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Toast-Region'
   */
  className?: RACToastRegionProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface ToastListProps<T> extends RACToastListProps<T> {
  ref?: Ref<HTMLOListElement>;
}
export interface ToastProps<T> extends RACToastProps<T>, ToastOwnProps {
  /**
   * Classes added after the identity class `abmex-Toast` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Toast'
   */
  className?: RACToastProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
/** RAC ToastContent's props (the `react-aria-components/Toast` entry does not export the interface). */
export type ToastContentProps = ComponentProps<typeof RACToastContent>;
export type ToastTitleProps = TextProps;
export type ToastDescriptionProps = TextProps;
export type ToastCloseProps = ButtonProps;

const [RegionScope, useRegionPart] = createCompoundContext<StyleContract>('ToastRegion');
const [ToastScope, useToastPart] = createCompoundContext<StyleContract>('Toast');

function List<T>({ className, ...props }: ToastListProps<T>) {
  const { unstyled } = useRegionPart('List');
  // RAC ToastList passes no DOM props to its <ol>, so `data-slot` goes through `render`.
  return (
    <RACToastList
      {...props}
      render={(domProps) => <ol {...domProps} data-slot="toast-list" />}
      className={composeClassName<ToastRegionRenderProps<T>>(className, unstyled, 'abmex-Toast-List', () => styles.list())}
    />
  );
}

function Region<T>(input: ToastRegionProps<T>) {
  const { unstyled, className, children, ...props } = useDefaults('ToastRegion', input);
  return (
    <RegionScope value={{ unstyled }}>
      <RACToastRegion
        data-slot="toast-region"
        {...props}
        className={composeClassName<ToastRegionRenderProps<T>>(className, unstyled, 'abmex-Toast-Region', () => styles.region())}
      >
        {/* RAC's own list for a function child carries react-aria-ToastList; the ABMEX List replaces it (OD-6). */}
        {typeof children === 'function' ? <List<T>>{children as (props: { toast: QueuedToast<T> }) => ReactElement}</List> : children}
      </RACToastRegion>
    </RegionScope>
  );
}

/** `ToastRegion` (root) with `.List`. A function child renders inside `.List`, as in RAC. */
export const ToastRegion = Object.assign(Region, { List });

function Root<T>(input: ToastProps<T>) {
  const { unstyled, className, ...props } = useDefaults('Toast', input);
  return (
    <ToastScope value={{ unstyled }}>
      <RACToast
        data-slot="toast"
        {...props}
        className={composeClassName<ToastRenderProps<T>>(className, unstyled, 'abmex-Toast', () => styles.toast())}
      />
    </ToastScope>
  );
}

function Content({ className, ...props }: ToastContentProps) {
  const { unstyled } = useToastPart('Content');
  return <RACToastContent data-slot="toast-content" {...props} className={mergeClassName(className, unstyled, 'abmex-Toast-Content', styles.content())} />;
}

const closeIcon = (
  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="1em" height="1em">
    <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
  </svg>
);

/** `Toast` (root) with `.Content`, `.Title`, `.Description`, `.Close`; parts are never exported flat (CF-05). */
export const Toast = Object.assign(Root, {
  Content,
  Title: partOf<ToastTitleProps>(useToastPart, 'Toast', 'Title', Text as (props: ToastTitleProps) => ReactElement, {
    slot: 'title',
    defaults: styles.title(),
  }),
  Description: partOf<ToastDescriptionProps>(useToastPart, 'Toast', 'Description', Text as (props: ToastDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted', size: 'sm' } as Partial<ToastDescriptionProps>,
    defaults: styles.description(),
  }),
  // RAC's close button props carry a localized aria-label ("Close"), so the icon needs none.
  Close: partOf<ToastCloseProps>(useToastPart, 'Toast', 'Close', Button as (props: ToastCloseProps) => ReactElement, {
    slot: 'close',
    preset: { variant: 'ghost', size: 'sm', children: closeIcon },
    defaults: styles.close(),
  }),
});

