// Popover — non-modal floating dialog anchored to its trigger. Compound over
// the engine's Popover (React Aria DialogTrigger + Popover + Dialog): focus
// moves into the content on open and back to the trigger on close; Escape and
// an outside press close it; the content renders in a portal on the
// `layer-dropdown` stacking layer.
import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';
import { Popover as Engine } from '@heroui/react';
import { mergePartProps } from '../../primitives/foundation/contract';
import { createCompound, placementOf } from '../../internal/compound';
import type { Align, CompoundContract, Side } from '../../internal/compound';

export type PopoverPart = 'trigger' | 'content';

export interface PopoverProps extends CompoundContract<PopoverPart> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}
export interface PopoverTriggerProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'children'> {
  ref?: Ref<HTMLButtonElement>;
  disabled?: boolean;
  children?: ReactNode;
}
export interface PopoverContentProps {
  /** Side of the trigger to place the content on. Default `bottom`. */
  side?: Side;
  /** Alignment along that side. Default `center`. */
  align?: Align;
  /** Distance from the trigger in pixels. Default 4. */
  sideOffset?: number;
  /** Accessible name; required when the content has no heading. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

const { Context, useCompound, partProps } = createCompound<PopoverPart>('Popover');
// The engine positions floating content with an inline z-index, which no class
// can beat, so the stacking-layer token is applied inline.
const LAYER = 'var(--layer-dropdown)';

function PopoverRoot({ open, defaultOpen, onOpenChange, unstyled, slotProps, children }: PopoverProps) {
  return (
    <Context value={{ unstyled, slotProps }}>
      <Engine isOpen={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>{children}</Engine>
    </Context>
  );
}

function Trigger({ disabled, ...own }: PopoverTriggerProps) {
  const props = partProps(useCompound('Trigger'), 'trigger', own,
    'inline-flex items-center justify-center gap-2 rounded-base border border-border px-3 py-2 text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50');
  return <Engine.Trigger render={(engine) => <button {...mergePartProps(engine, props)} type="button" disabled={disabled} role={undefined} />} />;
}

function Content({ side, align, sideOffset = 4, children, 'aria-label': label, 'aria-labelledby': labelledBy, ...own }: PopoverContentProps) {
  const { className, style, ...rest } = partProps(useCompound('Content'), 'content', own,
    'w-72 rounded-base border border-border bg-overlay p-4 text-fg shadow-overlay outline-none');
  return (
    <Engine.Content placement={placementOf(side, align)} offset={sideOffset}
      className={className} style={{ ...style, zIndex: LAYER }} {...rest}>
      <Engine.Dialog aria-label={label} aria-labelledby={labelledBy} className="outline-none">{children}</Engine.Dialog>
    </Engine.Content>
  );
}

/** Floating dialog: `Popover.Trigger`, `Popover.Content`. */
export const Popover = Object.assign(PopoverRoot, { Trigger, Content });
