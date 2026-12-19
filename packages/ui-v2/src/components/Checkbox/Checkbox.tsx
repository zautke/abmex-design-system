// Checkbox: an atom on RAC Checkbox (a <label> around a visually hidden
// <input>). RAC owns the checked, indeterminate and validation state and the
// keyboard behaviour. ABMEX renders the visible box itself, so the box is an
// internally rendered part, configured through `slotProps.box` (OD-2). RAC's
// CheckboxContext (GridList and Table selection, CheckboxGroup) reaches it.
//
// Parts (RAC 1.23's split form, for a checkbox with help text and an error):
// Field (CheckboxField, a <div> that owns the state and validation) and Button
// (CheckboxButton, the <label> with the box). The ABMEX Text (slot
// "description") and FieldError go beside the Button, inside the Field.
import type { HTMLAttributes, Ref } from 'react';
import {
  Checkbox as RACCheckbox,
  CheckboxButton as RACCheckboxButton,
  CheckboxField as RACCheckboxField,
  type CheckboxButtonProps as RACCheckboxButtonProps,
  type CheckboxFieldProps as RACCheckboxFieldProps,
  type CheckboxFieldRenderProps,
  type CheckboxProps as RACCheckboxProps,
  type CheckboxRenderProps,
} from 'react-aria-components/Checkbox';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, createCompoundContext, mergeSlotProps, mirrorState, partClassName, useDefaults, type SlotPropsValue, type StyleContract } from '../../contract/contract';

const LABEL = 'inline-flex items-center gap-2 text-sm text-fg cursor-default select-none disabled:opacity-disabled';

/** Checkbox's look as a recipe: `root` the label, `box` the visible box, `field` and `button` the split form (OD-1). */
export const checkboxVariants = tv({
  slots: {
    root: LABEL,
    field: 'flex flex-col items-start gap-1',
    button: LABEL,
    box: [
      'inline-flex size-4 shrink-0 items-center justify-center rounded-base border border-border-strong bg-surface text-primary-fg',
      'transition-colors duration-fast',
      'selected:border-primary selected:bg-primary indeterminate:border-primary indeterminate:bg-primary invalid:border-danger',
      'focus-visible:outline-solid focus-visible:outline-focus focus-visible:outline-(length:--ring-width) focus-visible:outline-offset-(--ring-offset)',
    ],
  },
});
const styles = checkboxVariants();

export type CheckboxOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Checkbox?: CheckboxOwnProps }
}

/** DOM props for the visible box. */
export type CheckboxBoxSlotProps = HTMLAttributes<HTMLSpanElement>;

export interface CheckboxProps extends RACCheckboxProps, CheckboxOwnProps {
  /**
   * Classes added after the identity class `abmex-Checkbox` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Checkbox'
   */
  className?: RACCheckboxProps['className'];
  ref?: Ref<HTMLLabelElement>;
  /** The internally rendered box: an object or a function of RAC's checkbox render state. */
  slotProps?: { box?: SlotPropsValue<CheckboxBoxSlotProps, CheckboxRenderProps> };
}

export interface CheckboxFieldProps extends RACCheckboxFieldProps, CheckboxOwnProps {
  ref?: Ref<HTMLDivElement>;
}
export interface CheckboxButtonProps extends RACCheckboxButtonProps {
  ref?: Ref<HTMLLabelElement>;
  /** The internally rendered box: an object or a function of RAC's checkbox render state (OD-2). */
  slotProps?: CheckboxProps['slotProps'];
}

const BOX_STATE = ['isSelected', 'isIndeterminate', 'isInvalid', 'isDisabled', 'isFocusVisible', 'isHovered', 'isPressed'] as const;

/** The visible box, drawn the same way by Checkbox and Checkbox.Button. */
function box(state: CheckboxRenderProps, unstyled: boolean | undefined, slot: NonNullable<CheckboxProps['slotProps']>['box']) {
  return (
    <span
      {...mergeSlotProps(
        { 'aria-hidden': true, 'data-slot': 'checkbox-box', ...mirrorState(state, BOX_STATE), className: cn('abmex-Checkbox-Box', !unstyled && styles.box()) },
        slot,
        state,
      )}
    >
      {state.isIndeterminate ? (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" width="75%" height="75%"><path d="M4 8h8" strokeLinecap="round" /></svg>
      ) : state.isSelected ? (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" width="75%" height="75%"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      ) : null}
    </span>
  );
}

function Root(input: CheckboxProps) {
  const { unstyled, className, children, slotProps, ...props } = useDefaults('Checkbox', input);
  return (
    <RACCheckbox data-slot="checkbox" {...props} className={composeClassName<CheckboxRenderProps>(className, unstyled, 'abmex-Checkbox', () => styles.root())}>
      {composeRenderProps(children, (label, state) => (
        <>
          {box(state, unstyled, slotProps?.box)}
          {label}
        </>
      ))}
    </RACCheckbox>
  );
}

// The Field's scope: presence for Checkbox.Button (CF-15) and the Field's `unstyled`.
const [Scope, usePart] = createCompoundContext<StyleContract>('Checkbox.Field');

function Field(input: CheckboxFieldProps) {
  const { unstyled, className, ...props } = useDefaults('Checkbox', input);
  return (
    <Scope value={{ unstyled }}>
      <RACCheckboxField data-slot="checkbox-field" {...props} className={composeClassName<CheckboxFieldRenderProps>(className, unstyled, 'abmex-Checkbox-Field', () => styles.field())} />
    </Scope>
  );
}

function Button({ className, children, slotProps, ...props }: CheckboxButtonProps) {
  const { unstyled } = usePart('Button');
  return (
    <RACCheckboxButton data-slot="checkbox-button" {...props} className={partClassName(className, unstyled, 'abmex-Checkbox-Button', styles.button())}>
      {composeRenderProps(children, (label, state) => (
        <>
          {box(state, unstyled, slotProps?.box)}
          {label}
        </>
      ))}
    </RACCheckboxButton>
  );
}

/**
 * `Checkbox` (the single-element form) with `.Field` and `.Button`, RAC's split form:
 * a Field holds one Button, and may hold a description and a FieldError.
 */
export const Checkbox = Object.assign(Root, { Field, Button });
/** `Checkbox.Field` under RAC's name. */
export const CheckboxField = Checkbox.Field;
/** `Checkbox.Button` under RAC's name. */
export const CheckboxButton = Checkbox.Button;
