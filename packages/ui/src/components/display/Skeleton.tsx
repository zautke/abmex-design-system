import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { SkeletonRoot } from './engine';
import { usePart } from './part';
import type { PartOwnProps, PartProps } from './part';

export type SkeletonVariant = 'default' | 'circular' | 'text';
export interface SkeletonOwnProps extends PartOwnProps { variant?: SkeletonVariant }
export type SkeletonProps = PartProps<'div'> & { variant?: SkeletonVariant };

const VARIANTS: Record<SkeletonVariant, string> = { default: 'rounded-base', circular: 'rounded-full', text: 'h-4 rounded-base' };

/** Placeholder shown while content loads. Hidden from assistive technology; announce loading elsewhere. */
export const Skeleton = (({ variant = 'default', ...input }: PropBag & { variant?: SkeletonVariant }) => usePart(
  { 'aria-hidden': true, ...input, 'data-variant': variant },
  { slot: 'skeleton', element: 'div', engine: SkeletonRoot, className: `bg-surface-2 motion-safe:animate-pulse ${VARIANTS[variant]}` },
  // The engine's own animation ignores reduced motion; this component's pulse is behind motion-safe.
  false, { animationType: 'none' },
).render()) as unknown as PrimitiveComponent<'div', SkeletonOwnProps, PrimitiveState>;
