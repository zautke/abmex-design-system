// RadioGroup: a compound on RAC RadioGroup. RAC's root owns the selected value,
// arrow-key roving, validation and ids; Radio items get them through RAC's
// RadioGroupStateContext. RAC's Radio only works inside a RadioGroup, so it is
// a dot part (CCC-6); ABMEX draws each radio's visible mark itself, so the
// mark is an internal part configured through the Radio's `slotProps.mark`.
//
// Parts: Label, Radio, Mark (inside each Radio), Description, FieldError.
import type { HTMLAttributes, ReactElement, Ref } from 'react';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import {
  Radio as RACRadio,
  RadioGroup as RACRadioGroup,
  type RadioGroupProps as RACRadioGroupProps,
  type RadioGroupRenderProps,
  type RadioProps as RACRadioProps,
  type RadioRenderProps,
} from 'react-aria-components/RadioGroup';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, createCompoundContext, mergeSlotProps, mirrorState, partClassName, partOf, useDefaults, type SlotPropsValue, type StyleContract } from '../../contract/contract';
import { FieldError, type FieldErrorProps } from '../FieldError/FieldError';
import { Label, type LabelProps } from '../Label/Label';
import { Text, type TextProps } from '../Text/Text';

/** RadioGroup's look as a recipe, one function per part (OD-1). */
export const radioGroupVariants = tv({
  slots: {
    root: 'flex flex-col gap-2 data-[orientation=horizontal]:flex-row data-[orientation=horizontal]:flex-wrap',
    label: '',
    radio: 'inline-flex items-center gap-2 text-sm text-fg cursor-default select-none data-disabled:opacity-disabled',
    mark: [
      'inline-flex size-4 shrink-0 rounded-full border border-border-strong bg-surface transition-[border-width,border-color] duration-fast',
      'data-selected:border-primary data-selected:border-4 data-invalid:border-danger',
      'data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:outline-(length:--ring-width) data-focus-visible:outline-offset-(--ring-offset)',
    ],
    description: 'text-sm',
    fieldError: '',
  },
});
const styles = radioGroupVariants();

export type RadioGroupOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { RadioGroup?: RadioGroupOwnProps }
}

export interface RadioGroupProps extends RACRadioGroupProps, RadioGroupOwnProps {
  /**
   * Classes added after the identity class `abmex-RadioGroup` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-RadioGroup'
   */
  className?: RACRadioGroupProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export type RadioGroupLabelProps = LabelProps;
/** DOM props for a radio's visible mark. */
export type RadioGroupMarkSlotProps = HTMLAttributes<HTMLSpanElement>;
export interface RadioGroupRadioProps extends RACRadioProps {
  ref?: Ref<HTMLLabelElement>;
  /** The internally rendered mark: an object or a function of RAC's radio render state (OD-2). */
  slotProps?: { mark?: SlotPropsValue<RadioGroupMarkSlotProps, RadioRenderProps> };
}
export type RadioGroupDescriptionProps = Omit<TextProps, 'slot'>;
export type RadioGroupFieldErrorProps = FieldErrorProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('RadioGroup');

function Root(input: RadioGroupProps) {
  const { unstyled, className, ...props } = useDefaults('RadioGroup', input);
  return (
    <Scope value={{ unstyled }}>
      <RACRadioGroup data-slot="radio-group" {...props} className={composeClassName<RadioGroupRenderProps>(className, unstyled, 'abmex-RadioGroup', () => styles.root())} />
    </Scope>
  );
}

const MARK_STATE = ['isSelected', 'isInvalid', 'isDisabled', 'isFocusVisible', 'isHovered', 'isPressed'] as const;

function Radio({ className, children, slotProps, ...props }: RadioGroupRadioProps) {
  const { unstyled } = usePart('Radio');
  return (
    <RACRadio data-slot="radio-group-radio" {...props} className={partClassName(className, unstyled, 'abmex-RadioGroup-Radio', styles.radio())}>
      {composeRenderProps(children, (label, state) => (
        <>
          <span
            {...mergeSlotProps(
              { 'aria-hidden': true, 'data-slot': 'radio-group-mark', ...mirrorState(state, MARK_STATE), className: cn('abmex-RadioGroup-Mark', !unstyled && styles.mark()) },
              slotProps?.mark,
              state,
            )}
          />
          {label}
        </>
      ))}
    </RACRadio>
  );
}

/** `RadioGroup` (root) with `.Label`, `.Radio`, `.Description`, `.FieldError`. */
export const RadioGroup = Object.assign(Root, {
  Label: partOf<RadioGroupLabelProps>(usePart, 'RadioGroup', 'Label', Label),
  Radio,
  Description: partOf<RadioGroupDescriptionProps>(usePart, 'RadioGroup', 'Description', Text as (props: RadioGroupDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted' },
    defaults: styles.description(),
  }),
  FieldError: partOf<RadioGroupFieldErrorProps>(usePart, 'RadioGroup', 'FieldError', FieldError),
});
