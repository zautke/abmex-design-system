// SelectionIndicator: an atom on RAC SelectionIndicator. RAC renders it only inside the selected item of a Tabs list, ToggleButtonGroup or RadioGroup (SelectionIndicatorContext) and animates it between items with a shared element transition.
import type { Ref } from 'react';
import { SelectionIndicator as RACSelectionIndicator, type SelectionIndicatorProps as RACSelectionIndicatorProps } from 'react-aria-components/SelectionIndicator';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** SelectionIndicator's look as a recipe (OD-1). */
export const selectionIndicatorVariants = tv({ base: "absolute inset-x-0 bottom-0 h-(--ring-width) rounded-base bg-primary transition-[translate,width] duration-base motion-reduce:transition-none" });

export type SelectionIndicatorOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { SelectionIndicator?: SelectionIndicatorOwnProps }
}

export interface SelectionIndicatorProps extends RACSelectionIndicatorProps, SelectionIndicatorOwnProps {
  /**
   * Classes added after the identity class `abmex-SelectionIndicator` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-SelectionIndicator'
   */
  className?: RACSelectionIndicatorProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const SelectionIndicator = atomOf<SelectionIndicatorProps, object>('SelectionIndicator', RACSelectionIndicator, (own) => selectionIndicatorVariants(own), []);
