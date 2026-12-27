// ToggleButtonGroup: an atom on RAC ToggleButtonGroup. RAC owns single or multiple selection across its ToggleButtons and arrow-key navigation, and hands both to them through ToggleButtonContext.
import type { Ref } from 'react';
import { ToggleButtonGroup as RACToggleButtonGroup, type ToggleButtonGroupProps as RACToggleButtonGroupProps } from 'react-aria-components/ToggleButtonGroup';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** ToggleButtonGroup's look as a recipe (OD-1). */
export const toggleButtonGroupVariants = tv({
  base: 'inline-flex orientation-vertical:flex-col',
  variants: {
    variant: {
      spaced: 'gap-1',
      // The buttons keep their own borders and overlap by one, so neighbours share a hairline and the group is as
      // tall as a button. The group owns this, not the buttons: only it knows which is first and last.
      joined: [
        'isolate *:relative *:shrink-0 *:rounded-none *:whitespace-nowrap',
        'orientation-horizontal:*:not-first:-ms-(--border-width) orientation-horizontal:*:first:rounded-s-base orientation-horizontal:*:last:rounded-e-base',
        'orientation-vertical:*:not-first:-mt-(--border-width) orientation-vertical:*:first:rounded-t-base orientation-vertical:*:last:rounded-b-base',
        '*:focus-visible:z-layer-sticky',
        // The mark that does not depend on colour. A border, because high contrast mode drops backgrounds and shadows.
        '*:selected:after:pointer-events-none *:selected:after:absolute *:selected:after:border-current',
        'orientation-horizontal:*:selected:after:inset-x-1.5 orientation-horizontal:*:selected:after:bottom-0 orientation-horizontal:*:selected:after:border-b-(length:--ring-width)',
        'orientation-vertical:*:selected:after:inset-y-1.5 orientation-vertical:*:selected:after:start-0 orientation-vertical:*:selected:after:border-s-(length:--ring-width)',
      ],
    },
  },
  defaultVariants: { variant: 'spaced' },
});

export interface ToggleButtonGroupOwnProps extends StyleContract {
  /**
   * `joined` draws the options as one control: one frame, a hairline between options, and a bar under the
   * selected one. Use it with outline buttons, for a choice among a few views of the same thing; add
   * `disallowEmptySelection` when one must always be chosen.
   * @default 'spaced'
   */
  variant?: 'spaced' | 'joined';
}

declare module '../../contract/contract' {
  interface ComponentDefaults { ToggleButtonGroup?: ToggleButtonGroupOwnProps }
}

export interface ToggleButtonGroupProps extends RACToggleButtonGroupProps, ToggleButtonGroupOwnProps {
  /**
   * Classes added after the identity class `abmex-ToggleButtonGroup` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ToggleButtonGroup'
   */
  className?: RACToggleButtonGroupProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const ToggleButtonGroup = atomOf<ToggleButtonGroupProps, Pick<ToggleButtonGroupOwnProps, 'variant'>>('ToggleButtonGroup', RACToggleButtonGroup, (own) => toggleButtonGroupVariants(own), ['variant']);
