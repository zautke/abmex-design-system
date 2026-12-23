// Card (lab): a standalone surface for one self-contained piece of content: a
// compound with no RAC counterpart that renders LayoutContainer, so it takes
// LayoutContainer's `as`, gap and alignment props. It knows nothing about where
// it is placed (a grid, a list, a CardStack).
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { LayoutContainer, type LayoutContainerProps } from '../../components/LayoutContainer/LayoutContainer';

/** Card's look as a recipe (OD-1). */
export const cardVariants = tv({
  base: 'rounded-field border border-border bg-surface text-fg',
  variants: {
    padding: { none: 'p-0', sm: 'p-4', md: 'p-6', lg: 'p-10' },
    elevation: { flat: '', raised: 'shadow-surface', floating: 'shadow-overlay' },
  },
  defaultVariants: { padding: 'md', elevation: 'raised' },
});

export interface CardOwnProps extends StyleContract {
  /** @default 'md' */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** @default 'raised' */
  elevation?: 'flat' | 'raised' | 'floating';
}

declare module '../../contract/contract' {
  interface ComponentDefaults { Card?: CardOwnProps }
}

export interface CardProps extends LayoutContainerProps, CardOwnProps {}

export function Card(input: CardProps) {
  const { padding, elevation, unstyled, className, ...props } = useDefaults('Card', input);
  return (
    <LayoutContainer
      {...props}
      data-slot="card"
      unstyled={unstyled}
      className={cn('abmex-Card', !unstyled && cardVariants({ padding, elevation }), className)}
    />
  );
}
