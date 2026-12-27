// DisclosureGroup: an atom on RAC DisclosureGroup (an accordion). RAC owns
// which ABMEX Disclosures inside it are expanded (single or multiple) through
// its group state context; each Disclosure needs an `id`.
import type { Ref } from 'react';
import { DisclosureGroup as RACDisclosureGroup, type DisclosureGroupProps as RACDisclosureGroupProps } from 'react-aria-components/DisclosureGroup';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** DisclosureGroup's look as a recipe (OD-1). */
export const disclosureGroupVariants = tv({ base: 'flex flex-col divide-y divide-border' });

export type DisclosureGroupOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { DisclosureGroup?: DisclosureGroupOwnProps }
}

export interface DisclosureGroupProps extends RACDisclosureGroupProps, DisclosureGroupOwnProps {
  /**
   * Classes added after the identity class `abmex-DisclosureGroup` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-DisclosureGroup'
   */
  className?: RACDisclosureGroupProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const DisclosureGroup = atomOf<DisclosureGroupProps>('DisclosureGroup', RACDisclosureGroup, () => disclosureGroupVariants());
