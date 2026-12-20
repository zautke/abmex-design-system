// Switch: an atom on RAC Switch (a <label> around a visually hidden <input
// role="switch">). RAC owns the on/off state and keyboard behaviour. ABMEX
// renders the visible track and thumb itself, so they are internally rendered
// parts, configured through `slotProps.track` and `slotProps.thumb` (OD-2).
//
// Parts (RAC 1.23's split form, for a switch with help text and an error):
// Field (SwitchField, a <div> that owns the state and validation) and Button
// (SwitchButton, the <label> with the track). The ABMEX Text (slot
// "description") and FieldError go beside the Button, inside the Field.
import type { HTMLAttributes, Ref } from 'react';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import {
  Switch as RACSwitch,
  SwitchButton as RACSwitchButton,
  SwitchField as RACSwitchField,
  type SwitchButtonProps as RACSwitchButtonProps,
  type SwitchFieldProps as RACSwitchFieldProps,
  type SwitchFieldRenderProps,
  type SwitchProps as RACSwitchProps,
  type SwitchRenderProps,
} from 'react-aria-components/Switch';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, createCompoundContext, mergeSlotProps, mirrorState, partClassName, useDefaults, type SlotPropsValue, type StyleContract } from '../../contract/contract';

const LABEL = 'inline-flex items-center gap-2 text-sm text-fg cursor-default select-none disabled:opacity-disabled';

/** Switch's look as a recipe: `root` the label, `track` and `thumb`, `field` and `button` the split form (OD-1). */
export const switchVariants = tv({
  slots: {
    root: LABEL,
    field: 'flex flex-col items-start gap-1',
    button: LABEL,
    track: [
      'inline-flex h-5 w-9 shrink-0 items-center rounded-base border border-border-strong bg-surface-3 px-0.5',
      'transition-colors duration-fast selected:border-primary selected:bg-primary',
      'focus-visible:outline-solid focus-visible:outline-focus focus-visible:outline-(length:--ring-width) focus-visible:outline-offset-(--ring-offset)',
    ],
    thumb: 'size-3.5 rounded-base bg-fg transition-transform duration-fast selected:translate-x-4 selected:bg-primary-fg rtl:selected:-translate-x-4',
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

export interface SwitchFieldProps extends RACSwitchFieldProps, SwitchOwnProps {
  ref?: Ref<HTMLDivElement>;
}
export interface SwitchButtonProps extends RACSwitchButtonProps {
  ref?: Ref<HTMLLabelElement>;
  /** The internally rendered track and thumb: objects or functions of RAC's switch render state (OD-2). */
  slotProps?: SwitchProps['slotProps'];
}

const STATE = ['isSelected', 'isDisabled', 'isFocusVisible', 'isHovered', 'isPressed', 'isReadOnly'] as const;

/** The visible track and thumb, drawn the same way by Switch and Switch.Button. */
function track(state: SwitchRenderProps, unstyled: boolean | undefined, slotProps: SwitchProps['slotProps']) {
  const mirrored = mirrorState(state, STATE);
  return (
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
  );
}

function Root(input: SwitchProps) {
  const { unstyled, className, children, slotProps, ...props } = useDefaults('Switch', input);
  return (
    <RACSwitch data-slot="switch" {...props} className={composeClassName<SwitchRenderProps>(className, unstyled, 'abmex-Switch', () => styles.root())}>
      {composeRenderProps(children, (label, state) => (
        <>
          {track(state, unstyled, slotProps)}
          {label}
        </>
      ))}
    </RACSwitch>
  );
}

// The Field's scope: presence for Switch.Button (CF-15) and the Field's `unstyled`.
const [Scope, usePart] = createCompoundContext<StyleContract>('Switch.Field');

function Field(input: SwitchFieldProps) {
  const { unstyled, className, ...props } = useDefaults('Switch', input);
  return (
    <Scope value={{ unstyled }}>
      <RACSwitchField data-slot="switch-field" {...props} className={composeClassName<SwitchFieldRenderProps>(className, unstyled, 'abmex-Switch-Field', () => styles.field())} />
    </Scope>
  );
}

function Button({ className, children, slotProps, ...props }: SwitchButtonProps) {
  const { unstyled } = usePart('Button');
  return (
    <RACSwitchButton data-slot="switch-button" {...props} className={partClassName(className, unstyled, 'abmex-Switch-Button', styles.button())}>
      {composeRenderProps(children, (label, state) => (
        <>
          {track(state, unstyled, slotProps)}
          {label}
        </>
      ))}
    </RACSwitchButton>
  );
}

/**
 * `Switch` (the single-element form) with `.Field` and `.Button`, RAC's split form:
 * a Field holds one Button, and may hold a description and a FieldError.
 */
export const Switch = Object.assign(Root, { Field, Button });
/** `Switch.Field` under RAC's name. */
export const SwitchField = Switch.Field;
/** `Switch.Button` under RAC's name. */
export const SwitchButton = Switch.Button;
