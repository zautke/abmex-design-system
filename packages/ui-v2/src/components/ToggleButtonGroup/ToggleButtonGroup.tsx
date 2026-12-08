// ToggleButtonGroup: an atom on RAC ToggleButtonGroup. RAC owns single or multiple selection across its ToggleButtons and arrow-key navigation, and hands both to them through ToggleButtonContext.
import type { Ref } from 'react';
import { ToggleButtonGroup as RACToggleButtonGroup, type ToggleButtonGroupProps as RACToggleButtonGroupProps } from 'react-aria-components/ToggleButtonGroup';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** ToggleButtonGroup's look as a recipe (OD-1). */
export const toggleButtonGroupVariants = tv({ base: "inline-flex gap-1 data-[orientation=vertical]:flex-col" });

export type ToggleButtonGroupOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ToggleButtonGroup?: ToggleButtonGroupOwnProps }
}

export interface ToggleButtonGroupProps extends RACToggleButtonGroupProps, ToggleButtonGroupOwnProps {
  ref?: Ref<HTMLDivElement>;
}

export const ToggleButtonGroup = atomOf<ToggleButtonGroupProps, object>('ToggleButtonGroup', RACToggleButtonGroup, (own) => toggleButtonGroupVariants(own), []);
