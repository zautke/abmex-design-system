// Breadcrumbs: an atom with one dot part on RAC Breadcrumbs (a <ol> of
// Breadcrumb items). RAC marks the last item current and gives each item's
// link its state through LinkContext, so an ABMEX Link inside a
// Breadcrumbs.Item is current or not without ABMEX code (CCC-7).
import type { ReactElement, Ref } from 'react';
import {
  Breadcrumb as RACBreadcrumb,
  Breadcrumbs as RACBreadcrumbs,
  type BreadcrumbProps as RACBreadcrumbProps,
  type BreadcrumbsProps as RACBreadcrumbsProps,
} from 'react-aria-components/Breadcrumbs';
import { tv } from 'tailwind-variants';
import { createCompoundContext, mergeClassName, partOf, useDefaults, type StyleContract } from '../../contract/contract';

/** Breadcrumbs' look as a recipe, one function per part (OD-1). */
export const breadcrumbsVariants = tv({
  slots: {
    root: 'm-0 flex flex-wrap items-center gap-1 p-0 list-none text-sm',
    item: "flex items-center gap-1 text-fg-muted not-last:after:content-['/'] not-last:after:text-fg-muted",
  },
});
const styles = breadcrumbsVariants();

export type BreadcrumbsOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Breadcrumbs?: BreadcrumbsOwnProps }
}

export interface BreadcrumbsProps<T extends object = object> extends RACBreadcrumbsProps<T>, BreadcrumbsOwnProps {
  /**
   * Classes added after the identity class `abmex-Breadcrumbs` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Breadcrumbs'
   */
  className?: RACBreadcrumbsProps<T>['className'];
  ref?: Ref<HTMLOListElement>;
}
export interface BreadcrumbsItemProps extends RACBreadcrumbProps {
  ref?: Ref<HTMLLIElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Breadcrumbs');

function Root<T extends object>(input: BreadcrumbsProps<T>) {
  const { unstyled, className, ...props } = useDefaults('Breadcrumbs', input);
  return (
    <Scope value={{ unstyled }}>
      <RACBreadcrumbs data-slot="breadcrumbs" {...props} className={mergeClassName(className, unstyled, 'abmex-Breadcrumbs', styles.root())} />
    </Scope>
  );
}

/** `Breadcrumbs` (root) with `.Item`. Put an ABMEX Link in each item. */
export const Breadcrumbs = Object.assign(Root, {
  Item: partOf<BreadcrumbsItemProps>(usePart, 'Breadcrumbs', 'Item', RACBreadcrumb, { rac: true, defaults: styles.item() }) as (props: BreadcrumbsItemProps) => ReactElement,
});
