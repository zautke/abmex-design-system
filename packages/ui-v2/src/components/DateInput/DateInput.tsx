// DateInput: an atom with one dot part on RAC DateInput, the editable date or
// time segments RAC reuses in DateField, TimeField, DatePicker and
// DateRangePicker (standalone by CCC-6). RAC owns the segments, their keyboard
// editing and locale order; Segment (DateSegment) is its pattern-only part.
import type { ReactElement, Ref } from 'react';
import {
  DateInput as RACDateInput,
  DateSegment as RACDateSegment,
  type DateInputProps as RACDateInputProps,
  type DateInputRenderProps,
  type DateSegmentProps as RACDateSegmentProps,
} from 'react-aria-components/DateField';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';

/** DateInput's look as a recipe, one function per part (OD-1). */
export const dateInputVariants = tv({
  slots: {
    root: [
      'flex h-8 min-w-0 items-center rounded-field border border-border bg-surface px-2 text-sm text-fg',
      'transition-colors duration-fast hover:not-invalid:border-border-strong focus-within:not-invalid:border-focus invalid:border-danger disabled:opacity-disabled',
    ],
    segment: 'rounded-base px-0.5 tabular-nums outline-none placeholder-shown:text-fg-muted type-literal:px-0 focus:bg-primary focus:not-placeholder-shown:text-primary-fg',
  },
});
const styles = dateInputVariants();

export type DateInputOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { DateInput?: DateInputOwnProps }
}

export interface DateInputProps extends RACDateInputProps, DateInputOwnProps {
  /**
   * Classes added after the identity class `abmex-DateInput` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-DateInput'
   */
  className?: RACDateInputProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface DateInputSegmentProps extends RACDateSegmentProps {
  ref?: Ref<HTMLSpanElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('DateInput');

function Root(input: DateInputProps) {
  const { unstyled, className, ...props } = useDefaults('DateInput', input);
  return (
    <Scope value={{ unstyled }}>
      <RACDateInput data-slot="date-input" {...props} className={composeClassName<DateInputRenderProps>(className, unstyled, 'abmex-DateInput', () => styles.root())} />
    </Scope>
  );
}

/** `DateInput` (root) with `.Segment`; its children are RAC's render function `(segment) => <DateInput.Segment segment={segment} />`. */
export const DateInput = Object.assign(Root, {
  Segment: partOf<DateInputSegmentProps>(usePart, 'DateInput', 'Segment', RACDateSegment, { rac: true, defaults: styles.segment() }) as (props: DateInputSegmentProps) => ReactElement,
});
