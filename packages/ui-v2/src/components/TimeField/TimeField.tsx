// TimeField: a compound on RAC TimeField; the time counterpart of DateField,
// with the same parts: Label, Input (the ABMEX DateInput), Description,
// FieldError. RAC owns the time value, hour cycle and segments.
import type { Ref } from 'react';
import type { TimeValue } from 'react-aria-components';
import { TimeField as RACTimeField, type DateFieldRenderProps, type TimeFieldProps as RACTimeFieldProps } from 'react-aria-components/TimeField';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { dateFieldParts, dateFieldVariants } from '../DateField/DateField';
import { DateInput, type DateInputProps } from '../DateInput/DateInput';

/** TimeField's look as a recipe (OD-1): DateField's. */
export const timeFieldVariants = tv({ extend: dateFieldVariants });
const styles = timeFieldVariants();

export type TimeFieldOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { TimeField?: TimeFieldOwnProps }
}

export interface TimeFieldProps<T extends TimeValue = TimeValue> extends RACTimeFieldProps<T>, TimeFieldOwnProps {
  /**
   * Classes added after the identity class `abmex-TimeField` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-TimeField'
   */
  className?: RACTimeFieldProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('TimeField');

function Root<T extends TimeValue>(input: TimeFieldProps<T>) {
  const { unstyled, className, ...props } = useDefaults('TimeField', input);
  return (
    <Scope value={{ unstyled }}>
      <RACTimeField<T> data-slot="time-field" {...props} className={composeClassName<DateFieldRenderProps>(className, unstyled, 'abmex-TimeField', () => styles.root())} />
    </Scope>
  );
}

/** `TimeField` (root) with `.Label`, `.Input`, `.Description`, `.FieldError`. */
export const TimeField = Object.assign(Root, {
  ...dateFieldParts(usePart, 'TimeField'),
  Input: partOf<DateInputProps>(usePart, 'TimeField', 'Input', DateInput),
});
