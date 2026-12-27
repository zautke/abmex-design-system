// Label: an atom on RAC Label. RAC reuses Label across field patterns, which
// give it `htmlFor`/`id` through LabelContext; this Label consumes that context
// because it wraps RAC's.
import type { Ref } from 'react';
import { Label as RACLabel, type LabelProps as RACLabelProps } from 'react-aria-components/Label';
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Label's look as a recipe (OD-1). */
export const labelVariants = tv({ base: 'text-sm font-medium text-fg' });

export type LabelOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Label?: LabelOwnProps }
}

export interface LabelProps extends RACLabelProps, LabelOwnProps {
  /**
   * Classes added after the identity class `abmex-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Label'
   */
  className?: RACLabelProps['className'];
  ref?: Ref<HTMLLabelElement>;
}

export function Label(input: LabelProps) {
  const { unstyled, className, ...props } = useDefaults('Label', input);
  return <RACLabel data-slot="label" {...props} className={mergeClassName(className, unstyled, 'abmex-Label', labelVariants())} />;
}
