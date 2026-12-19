import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { SeparatorRoot } from '@heroui/react';
import { usePart } from '../../internal/part';
import type { PartOwnProps, PartProps } from '../../internal/part';

export type SeparatorOrientation = 'horizontal' | 'vertical';
export interface SeparatorOwnProps extends PartOwnProps {
  orientation?: SeparatorOrientation;
  /** Purely visual: removes separator semantics. Default true. */
  decorative?: boolean;
}
export type SeparatorProps = PartProps<'div'> & Omit<SeparatorOwnProps, keyof PartOwnProps>;

/** Hairline between content. */
export const Separator = (({ orientation = 'horizontal', decorative = true, ...input }: PropBag & SeparatorOwnProps) => usePart(
  { ...input, 'data-orientation': orientation },
  {
    slot: 'separator', element: orientation === 'horizontal' ? 'hr' : 'div', engine: SeparatorRoot,
    className: `shrink-0 border-0 bg-border ${orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px'}`,
  },
  false,
  { orientation },
  decorative ? { role: 'none', 'aria-orientation': undefined } : undefined,
).render()) as unknown as PrimitiveComponent<'div', SeparatorOwnProps, PrimitiveState>;
