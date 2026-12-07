// Tooltip — a short label shown while its trigger is hovered or has keyboard
// focus. Compound over the engine's Tooltip (React Aria TooltipTrigger +
// Tooltip): Escape hides it, focus never moves into it, the content is wired to
// the trigger with aria-describedby and renders in a portal on the
// `layer-tooltip` stacking layer.
import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';
import { Tooltip as Engine } from '@heroui/react';
import { mergePartProps } from '../../primitives/foundation/contract';
import { createCompound, placementOf } from '../../internal/compound';
import type { Align, CompoundContract, Side } from '../../internal/compound';

export type TooltipPart = 'trigger' | 'content';

export interface TooltipProps extends CompoundContract<TooltipPart> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Milliseconds of hover before it opens. Engine default when omitted. */
  delay?: number;
  /** Milliseconds before it closes after hover ends. Engine default when omitted. */
  closeDelay?: number;
  disabled?: boolean;
  children?: ReactNode;
}
export interface TooltipTriggerProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'children'> {
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}
export interface TooltipContentProps {
  side?: Side;
  align?: Align;
  /** Distance from the trigger in pixels. Default 4. */
  sideOffset?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

const { Context, useCompound, partProps } = createCompound<TooltipPart>('Tooltip');
// The engine positions floating content with an inline z-index, which no class
// can beat, so the stacking-layer token is applied inline.
const LAYER = 'var(--layer-tooltip)';

function TooltipRoot({ open, defaultOpen, onOpenChange, delay, closeDelay, disabled, unstyled, slotProps, children }: TooltipProps) {
  return (
    <Context value={{ unstyled, slotProps }}>
      <Engine isOpen={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} delay={delay} closeDelay={closeDelay} isDisabled={disabled}>
        {children}
      </Engine>
    </Context>
  );
}

function Trigger(own: TooltipTriggerProps) {
  const props = partProps(useCompound('Trigger'), 'trigger', own,
    'inline-flex items-center justify-center rounded-base text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus');
  return <Engine.Trigger render={(engine) => <button {...mergePartProps(engine, props)} type="button" />} />;
}

function Content({ side = 'top', align, sideOffset = 4, children, ...own }: TooltipContentProps) {
  const { style, ...rest } = partProps(useCompound('Content'), 'content', own,
    'rounded-base border border-border bg-overlay px-3 py-1.5 text-sm text-fg shadow-overlay');
  return (
    <Engine.Content placement={placementOf(side, align)} offset={sideOffset} style={{ ...style, zIndex: LAYER }} {...rest}>
      {children}
    </Engine.Content>
  );
}

/** Hover and focus label: `Tooltip.Trigger`, `Tooltip.Content`. */
export const Tooltip = Object.assign(TooltipRoot, { Trigger, Content });
