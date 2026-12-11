// Group: an atom on RAC Group. RAC Group is role=group with hover, focus-within, invalid and disabled state; field patterns (NumberField, DatePicker) put their input and buttons in one.
import type { Ref } from 'react';
import { Group as RACGroup, type GroupProps as RACGroupProps } from 'react-aria-components/Group';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** Group's look as a recipe (OD-1). */
export const groupVariants = tv({ base: "inline-flex items-center rounded-field border border-border bg-surface transition-colors duration-fast hover:not-invalid:border-border-strong focus-within:not-invalid:border-focus invalid:border-danger disabled:opacity-disabled" });

export type GroupOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Group?: GroupOwnProps }
}

export interface GroupProps extends RACGroupProps, GroupOwnProps {
  /**
   * Classes added after the identity class `abmex-Group` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Group'
   */
  className?: RACGroupProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const Group = atomOf<GroupProps, object>('Group', RACGroup, (own) => groupVariants(own), []);
