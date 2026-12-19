import type { ReactNode } from 'react';
import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { ChipRoot } from '@heroui/react';
import { createPart, createScope, usePart } from '../../internal/part';
import type { PartOwnProps, PartProps } from '../../internal/part';

export type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';
export interface BadgeOwnProps extends PartOwnProps { variant?: BadgeVariant }
export type BadgeProps = PartProps<'span'> & { variant?: BadgeVariant };

const scope = createScope<{ unstyled: boolean }>('Badge');

const VARIANTS: Record<BadgeVariant, string> = {
  default: 'border-transparent bg-primary text-primary-fg',
  secondary: 'border-transparent bg-surface-2 text-fg',
  destructive: 'border-transparent bg-danger text-danger-fg',
  outline: 'border-border bg-transparent text-fg',
};

const Root = (({ variant = 'default', children, ...input }: PropBag & { variant?: BadgeVariant; children?: ReactNode }) => {
  const root = usePart({ ...input, 'data-variant': variant }, {
    slot: 'badge', element: 'span', engine: ChipRoot,
    className: `inline-flex items-center gap-1 rounded-base border px-2 py-0.5 text-xs font-semibold ${VARIANTS[variant]}`,
  });
  // The engine wraps bare text in a label of its own; wrap it here so every part carries this system's data-slot.
  const content = typeof children === 'string' || typeof children === 'number' ? <span data-slot="badge-label">{children}</span> : children;
  return <scope.Context value={{ unstyled: root.unstyled }}>{root.render({ ...root.props, children: content })}</scope.Context>;
}) as unknown as PrimitiveComponent<'span', BadgeOwnProps, PrimitiveState>;

const Icon = createPart(scope, 'Icon', { slot: 'badge-icon', element: 'span', className: 'inline-flex size-4 shrink-0 items-center justify-center' });

/** Short status or category label. Parts: Icon. */
export const Badge = Object.assign(Root, { Icon });
