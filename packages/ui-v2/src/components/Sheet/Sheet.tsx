// Sheet: a compound on RAC Sheet, a swipeable overlay from the edge of the
// viewport. RAC renders it inside a SheetOverlay with a SheetBackdrop; the
// consumer never writes those, so they are internal parts configured through
// `slotProps.overlay` and `slotProps.backdrop` (OD-2). Overlay behaviour
// (position, swipeDirection, snapPoints, preventDismissal, isOpen,
// onOpenChange) is RAC's and set on Sheet, which passes it to RAC's
// SheetOverlay; swipe and stack animation props go to RAC's Sheet. Content is
// RAC's SheetContent (the dialog inside), a dot part. RAC's element-less
// SheetTrigger is re-exported here unchanged.
import type { HTMLAttributes, ReactElement, Ref } from 'react';
import {
  Sheet as RACSheet,
  SheetBackdrop as RACSheetBackdrop,
  SheetContent as RACSheetContent,
  SheetOverlay as RACSheetOverlay,
  type SheetContentProps as RACSheetContentProps,
  type SheetOverlayProps as RACSheetOverlayProps,
  type SheetProps as RACSheetProps,
  type SheetRenderProps,
} from 'react-aria-components/Sheet';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, createCompoundContext, mergeSlotProps, partOf, useDefaults, type SlotPropsValue, type StyleContract } from '../../contract/contract';

export { SheetTrigger } from 'react-aria-components/Sheet';
export type { SheetTriggerProps } from 'react-aria-components/Sheet';

/** Sheet's look as a recipe, one function per part (OD-1). */
export const sheetVariants = tv({
  slots: {
    // RAC positions the overlay and the sheet with inline styles (a flex column that centres its
    // child); ABMEX only sizes the sheet along its edge and draws it.
    overlay: 'z-layer-modal',
    backdrop: 'fixed inset-0 bg-backdrop entering:animate-in entering:fade-in exiting:animate-out exiting:fade-out entering:animation-duration-fast exiting:animation-duration-fast entering:ease-base exiting:ease-base',
    root: [
      'bg-overlay text-fg shadow-overlay border-border outline-none',
      'data-[position=bottom]:w-full data-[position=bottom]:rounded-t-base data-[position=bottom]:border-t',
      'data-[position=top]:w-full data-[position=top]:rounded-b-base data-[position=top]:border-b',
      'data-[position=left]:h-full data-[position=left]:w-80 data-[position=left]:border-e',
      'data-[position=right]:h-full data-[position=right]:w-80 data-[position=right]:border-s',
      // Slides in from its edge (tw-animate-css). The plugin has no variant for data-position.
      'entering:animate-in exiting:animate-out entering:animation-duration-base exiting:animation-duration-base entering:ease-base exiting:ease-base',
      'data-[position=bottom]:entering:slide-in-from-bottom data-[position=bottom]:exiting:slide-out-to-bottom data-[position=top]:entering:slide-in-from-top data-[position=top]:exiting:slide-out-to-top',
      'data-[position=left]:entering:slide-in-from-left data-[position=left]:exiting:slide-out-to-left data-[position=right]:entering:slide-in-from-right data-[position=right]:exiting:slide-out-to-right',
    ],
    content: 'flex flex-col gap-3 p-4 outline-none',
  },
});
const styles = sheetVariants();

export type SheetOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Sheet?: SheetOwnProps }
}

/** DOM props for the internally rendered overlay and backdrop. */
export type SheetPartSlotProps = HTMLAttributes<HTMLDivElement>;

const SHEET_KEYS = ['swipeAnimation', 'swipeAnimationRange', 'stackAnimation', 'overscrollPadding'] as const;

export interface SheetProps extends Omit<RACSheetOverlayProps, 'className' | 'style' | 'children' | 'render'>, Pick<RACSheetProps, (typeof SHEET_KEYS)[number] | 'className' | 'style' | 'children'>, SheetOwnProps {
  /**
   * Classes added after the identity class `abmex-Sheet` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Sheet'
   */
  className?: RACSheetProps['className'];
  ref?: Ref<HTMLDivElement>;
  /** The internally rendered overlay and backdrop: objects or functions of RAC's sheet render state. */
  slotProps?: { overlay?: SlotPropsValue<SheetPartSlotProps, SheetRenderProps>; backdrop?: SlotPropsValue<SheetPartSlotProps, SheetRenderProps> };
}
export interface SheetContentProps extends RACSheetContentProps {
  ref?: Ref<HTMLElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Sheet');

function Root(input: SheetProps) {
  const { unstyled, className, style, children, ref, slotProps, ...rest } = useDefaults('Sheet', input);
  const sheet: Record<string, unknown> = {};
  const overlay: Record<string, unknown> = { ...rest };
  for (const key of SHEET_KEYS) {
    if (key in overlay) sheet[key] = overlay[key];
    delete overlay[key];
  }
  const part = (slot: 'overlay' | 'backdrop', identity: string, defaults: string) => (state: SheetRenderProps) =>
    mergeSlotProps({ className: cn(identity, !unstyled && defaults) }, slotProps?.[slot], state).className ?? '';
  return (
    <Scope value={{ unstyled }}>
      <RACSheetOverlay {...overlay} data-slot="sheet-overlay" className={part('overlay', 'abmex-Sheet-Overlay', styles.overlay())}>
        <RACSheetBackdrop data-slot="sheet-backdrop" className={part('backdrop', 'abmex-Sheet-Backdrop', styles.backdrop())} />
        <RACSheet {...sheet} data-slot="sheet" ref={ref} style={style} className={composeClassName<SheetRenderProps>(className, unstyled, 'abmex-Sheet', () => styles.root())}>
          {children}
        </RACSheet>
      </RACSheetOverlay>
    </Scope>
  );
}

/** `Sheet` (root) with `.Content`; open it with RAC's SheetTrigger. */
export const Sheet = Object.assign(Root, {
  Content: partOf<SheetContentProps>(usePart, 'Sheet', 'Content', RACSheetContent as never, { rac: true, defaults: styles.content() }) as (props: SheetContentProps) => ReactElement,
});
