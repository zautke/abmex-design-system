// Sheet: a compound on RAC Sheet, a swipeable overlay from the edge of the viewport. RAC's
// anatomy is `<SheetOverlay><SheetBackdrop /><Sheet><SheetContent /></Sheet></SheetOverlay>`.
// Two forms:
// - `<Sheet>` alone renders the overlay and the backdrop itself. Overlay behaviour (position,
//   swipeDirection, snapPoints, preventDismissal, isOpen, onOpenChange) is set on Sheet and passed
//   to RAC's SheetOverlay, as is every other prop that is not the sheet's own (`className`,
//   `style`, `render`, `children`, `ref`, and the swipe and stack animation props). The two
//   internal parts are configured through `slotProps.overlay` and `slotProps.backdrop` (OD-2).
// - `<Sheet.Overlay><Sheet.Backdrop /><Sheet>…</Sheet></Sheet.Overlay>`: RAC's anatomy, one
//   ABMEX part per RAC component, each with RAC's own props (the backdrop's `swipeAnimation`,
//   `swipeAnimationRange`, `style` and `render` among them). Sheet then renders the sheet only
//   and every prop it gets is RAC Sheet's.
// Content is RAC's SheetContent (the dialog inside), a dot part. RAC's element-less
// SheetTrigger is re-exported here unchanged.
import { useContext, type HTMLAttributes, type ReactElement, type Ref } from 'react';
import {
  Sheet as RACSheet,
  SheetBackdrop as RACSheetBackdrop,
  SheetContent as RACSheetContent,
  SheetOverlay as RACSheetOverlay,
  type SheetBackdropProps as RACSheetBackdropProps,
  type SheetContentProps as RACSheetContentProps,
  type SheetOverlayProps as RACSheetOverlayProps,
  type SheetProps as RACSheetProps,
  type SheetRenderProps,
} from 'react-aria-components/Sheet';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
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

export interface SheetProps extends Omit<RACSheetOverlayProps, 'className' | 'style' | 'children' | 'render'>, Pick<RACSheetProps, (typeof SHEET_KEYS)[number] | 'className' | 'style' | 'children' | 'render'>, SheetOwnProps {
  /**
   * Classes added after the identity class `abmex-Sheet` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Sheet'
   */
  className?: RACSheetProps['className'];
  ref?: Ref<HTMLDivElement>;
  /**
   * The overlay and backdrop Sheet renders when it is not inside a `Sheet.Overlay`: objects or functions of
   * RAC's sheet render state. Every key is forwarded to the part's element; `className` and `style` merge.
   * Ignored inside a `Sheet.Overlay`, where the parts take these props themselves.
   */
  slotProps?: { overlay?: SlotPropsValue<SheetPartSlotProps, SheetRenderProps>; backdrop?: SlotPropsValue<SheetPartSlotProps, SheetRenderProps> };
}
export interface SheetOverlayProps extends RACSheetOverlayProps, SheetOwnProps {
  /**
   * Classes added after the identity class `abmex-Sheet-Overlay` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Sheet-Overlay'
   */
  className?: RACSheetOverlayProps['className'];
  ref?: Ref<HTMLDivElement>;
}
/**
 * RAC SheetBackdrop's props, passed through. RAC 1.23.0 types `render` here but does not apply it:
 * it sets the function on its `<div>` (seen in the browser, 2026-12-12). ui-v2 forwards it unchanged.
 */
export interface SheetBackdropProps extends RACSheetBackdropProps {
  ref?: Ref<HTMLDivElement>;
}
export interface SheetContentProps extends RACSheetContentProps {
  ref?: Ref<HTMLElement>;
}

/** `explicit`: set by Sheet.Overlay for the Sheet it wraps; a Sheet's own scope drops it, so a sheet nested in its content starts again. */
const [Scope, usePart] = createCompoundContext<StyleContract & { explicit?: boolean }>('Sheet');

function Root(input: SheetProps) {
  const scope = useContext(Scope);
  const explicit = scope?.explicit === true;
  const { unstyled = explicit ? scope.unstyled : undefined, className, style, children, ref, render, slotProps, ...rest } = useDefaults('Sheet', input);
  const sheet: Record<string, unknown> = {};
  const overlay: Record<string, unknown> = { ...rest };
  for (const key of SHEET_KEYS) {
    if (key in overlay) sheet[key] = overlay[key];
    delete overlay[key];
  }
  const sheetElement = (
    <Scope value={{ unstyled }}>
      {/* In a Sheet.Overlay every remaining prop is RAC Sheet's. */}
      <RACSheet {...(explicit ? overlay : undefined)} {...sheet} data-slot="sheet" ref={ref} style={style} render={render} className={composeClassName<SheetRenderProps>(className, unstyled, 'abmex-Sheet', () => styles.root())}>
        {children}
      </RACSheet>
    </Scope>
  );
  if (explicit) return sheetElement;
  const overlaySlot = slotProps?.overlay;
  return (
    <RACSheetOverlay
      {...overlay}
      data-slot="sheet-overlay"
      className={cn('abmex-Sheet-Overlay', !unstyled && styles.overlay())}
      render={overlaySlot ? (domProps, state) => <div {...mergeSlotProps(domProps as SheetPartSlotProps, overlaySlot, state)} /> : undefined}
    >
      {(state) => (
        <>
          <RACSheetBackdrop {...mergeSlotProps<SheetPartSlotProps, SheetRenderProps>({ className: cn('abmex-Sheet-Backdrop', !unstyled && styles.backdrop()) }, slotProps?.backdrop, state)} data-slot="sheet-backdrop" />
          {sheetElement}
        </>
      )}
    </RACSheetOverlay>
  );
}

/** RAC SheetOverlay as a part: the container the consumer writes around `Sheet.Backdrop` and `Sheet`. It owns the overlay behaviour and the open state. */
function Overlay(input: SheetOverlayProps) {
  const { unstyled, className, children, ...props } = useDefaults('Sheet', input);
  return (
    <RACSheetOverlay data-slot="sheet-overlay" {...props} className={composeClassName<SheetRenderProps>(className, unstyled, 'abmex-Sheet-Overlay', () => styles.overlay())}>
      {composeRenderProps(children, (content) => <Scope value={{ unstyled, explicit: true }}>{content}</Scope>)}
    </RACSheetOverlay>
  );
}

/** `Sheet` (root) with `.Overlay`, `.Backdrop` and `.Content`; open it with RAC's SheetTrigger. `Sheet` alone renders its own overlay and backdrop. */
export const Sheet = Object.assign(Root, {
  Overlay,
  /** RAC SheetBackdrop: the backdrop behind the sheet, inside a `Sheet.Overlay`. */
  Backdrop: partOf<SheetBackdropProps>(usePart, 'Sheet', 'Backdrop', RACSheetBackdrop, { rac: true, defaults: styles.backdrop() }) as (props: SheetBackdropProps) => ReactElement,
  Content: partOf<SheetContentProps>(usePart, 'Sheet', 'Content', RACSheetContent as never, { rac: true, defaults: styles.content() }) as (props: SheetContentProps) => ReactElement,
});
/** `Sheet.Overlay` under RAC's name. */
export const SheetOverlay = Sheet.Overlay;
/** `Sheet.Backdrop` under RAC's name. */
export const SheetBackdrop = Sheet.Backdrop;
