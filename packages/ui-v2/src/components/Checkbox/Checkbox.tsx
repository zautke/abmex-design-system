// Checkbox: an atom on RAC Checkbox (a <label> around a visually hidden
// <input>). RAC owns the checked, indeterminate and validation state and the
// keyboard behaviour. ABMEX renders the visible box itself, so the box is an
// internally rendered part, configured through `slotProps.box` (OD-2). RAC's
// CheckboxContext (GridList and Table selection, CheckboxGroup) reaches it.
import type { HTMLAttributes, Ref } from 'react';
import { Checkbox as RACCheckbox, type CheckboxProps as RACCheckboxProps, type CheckboxRenderProps } from 'react-aria-components/Checkbox';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, mergeSlotProps, mirrorState, useDefaults, type SlotPropsValue, type StyleContract } from '../../contract/contract';

/** Checkbox's look as a recipe: `root` the label, `box` the visible box (OD-1). */
export const checkboxVariants = tv({
  slots: {
    root: 'inline-flex items-center gap-2 text-sm text-fg cursor-default select-none data-disabled:opacity-disabled',
    box: [
      'inline-flex size-4 shrink-0 items-center justify-center rounded-base border border-border-strong bg-surface text-primary-fg',
      'transition-colors duration-fast',
      'data-selected:border-primary data-selected:bg-primary data-indeterminate:border-primary data-indeterminate:bg-primary data-invalid:border-danger',
      'data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:outline-(length:--ring-width) data-focus-visible:outline-offset-(--ring-offset)',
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

const BOX_STATE = ['isSelected', 'isIndeterminate', 'isInvalid', 'isDisabled', 'isFocusVisible', 'isHovered', 'isPressed'] as const;

export function Checkbox(input: CheckboxProps) {
  const { unstyled, className, children, slotProps, ...props } = useDefaults('Checkbox', input);
  return (
    <RACCheckbox data-slot="checkbox" {...props} className={composeClassName<CheckboxRenderProps>(className, unstyled, 'abmex-Checkbox', () => styles.root())}>
      {composeRenderProps(children, (label, state) => (
        <>
          <span
            {...mergeSlotProps(
              { 'aria-hidden': true, 'data-slot': 'checkbox-box', ...mirrorState(state, BOX_STATE), className: cn('abmex-Checkbox-Box', !unstyled && styles.box()) },
              slotProps?.box,
              state,
            )}
          >
            {state.isIndeterminate ? (
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" width="75%" height="75%"><path d="M4 8h8" strokeLinecap="round" /></svg>
            ) : state.isSelected ? (
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" width="75%" height="75%"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : null}
          </span>
          {label}
        </>
      ))}
    </RACCheckbox>
  );
}
