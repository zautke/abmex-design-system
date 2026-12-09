// Switch: an atom on RAC Switch (a <label> around a visually hidden <input
// role="switch">). RAC owns the on/off state and keyboard behaviour. ABMEX
// renders the visible track and thumb itself, so they are internally rendered
// parts, configured through `slotProps.track` and `slotProps.thumb` (OD-2).
import type { HTMLAttributes, Ref } from 'react';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import { Switch as RACSwitch, type SwitchProps as RACSwitchProps, type SwitchRenderProps } from 'react-aria-components/Switch';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, mergeSlotProps, mirrorState, useDefaults, type SlotPropsValue, type StyleContract } from '../../contract/contract';

/** Switch's look as a recipe: `root` the label, `track` and `thumb` (OD-1). */
export const switchVariants = tv({
  slots: {
    root: 'inline-flex items-center gap-2 text-sm text-fg cursor-default select-none data-disabled:opacity-disabled',
    track: [
      'inline-flex h-5 w-9 shrink-0 items-center rounded-base border border-border-strong bg-surface-3 px-0.5',
      'transition-colors duration-fast data-selected:border-primary data-selected:bg-primary',
      'data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:outline-(length:--ring-width) data-focus-visible:outline-offset-(--ring-offset)',
    ],
    thumb: 'size-3.5 rounded-base bg-fg transition-transform duration-fast data-selected:translate-x-4 data-selected:bg-primary-fg rtl:data-selected:-translate-x-4',
  },
});
const styles = switchVariants();

export type SwitchOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Switch?: SwitchOwnProps }
}

/** DOM props for the visible track and thumb. */
export type SwitchPartSlotProps = HTMLAttributes<HTMLSpanElement>;

export interface SwitchProps extends RACSwitchProps, SwitchOwnProps {
  /**
   * Classes added after the identity class `abmex-Switch` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Switch'
   */
  className?: RACSwitchProps['className'];
  ref?: Ref<HTMLLabelElement>;
  /** The internally rendered track and thumb: objects or functions of RAC's switch render state. */
  slotProps?: {
    track?: SlotPropsValue<SwitchPartSlotProps, SwitchRenderProps>;
    thumb?: SlotPropsValue<SwitchPartSlotProps, SwitchRenderProps>;
  };
}

const STATE = ['isSelected', 'isDisabled', 'isFocusVisible', 'isHovered', 'isPressed', 'isReadOnly'] as const;

export function Switch(input: SwitchProps) {
  const { unstyled, className, children, slotProps, ...props } = useDefaults('Switch', input);
  return (
    <RACSwitch data-slot="switch" {...props} className={composeClassName<SwitchRenderProps>(className, unstyled, 'abmex-Switch', () => styles.root())}>
      {composeRenderProps(children, (label, state) => {
        const mirrored = mirrorState(state, STATE);
        return (
          <>
            <span
              {...mergeSlotProps(
                { 'aria-hidden': true, 'data-slot': 'switch-track', ...mirrored, className: cn('abmex-Switch-Track', !unstyled && styles.track()) },
                slotProps?.track,
                state,
              )}
            >
              <span
                {...mergeSlotProps(
                  { 'data-slot': 'switch-thumb', ...mirrored, className: cn('abmex-Switch-Thumb', !unstyled && styles.thumb()) },
                  slotProps?.thumb,
                  state,
                )}
              />
            </span>
            {label}
          </>
        );
      })}
    </RACSwitch>
  );
}
