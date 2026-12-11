// Select: a compound on RAC Select. RAC's root owns the selection, open state,
// typeahead, hidden native select and validation, and hands them to its
// children through LabelContext, ButtonContext (the trigger, unslotted),
// SelectValueContext, PopoverContext, ListBoxContext, TextContext (slots
// "description", "errorMessage") and FieldErrorContext (CCC-7).
//
// Parts: Label (Label), Trigger (Button), Value (RAC SelectValue),
// Indicator (decorative chevron, mirrors data-open), Popover (Popover),
// ListBox (ListBox; its items are ListBox.Item), Description (Text),
// FieldError (FieldError).
import { useContext, type HTMLAttributes, type ReactElement, type Ref } from 'react';
import {
  Select as RACSelect,
  SelectStateContext,
  SelectValue as RACSelectValue,
  type SelectProps as RACSelectProps,
  type SelectRenderProps,
  type SelectValueProps as RACSelectValueProps,
} from 'react-aria-components/Select';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, mergeClassName, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { FieldError, type FieldErrorProps } from '../FieldError/FieldError';
import { Label, type LabelProps } from '../Label/Label';
import { ListBox, type ListBoxProps } from '../ListBox/ListBox';
import { Popover, type PopoverProps } from '../Popover/Popover';
import { Text, type TextProps } from '../Text/Text';

/** Select's look as a recipe, one function per part (OD-1). */
export const selectVariants = tv({
  slots: {
    root: 'flex flex-col gap-1',
    label: '',
    trigger: 'w-full justify-between font-normal',
    value: 'truncate placeholder-shown:text-fg-muted',
    indicator: 'inline-flex size-4 shrink-0 transition-transform duration-fast open:rotate-180',
    popover: 'min-w-(--trigger-width) max-h-72 overflow-auto',
    listBox: '',
    description: 'text-sm',
    fieldError: '',
  },
});
const styles = selectVariants();

export type SelectOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Select?: SelectOwnProps }
}

export interface SelectProps<T extends object = object, M extends SelectMode = 'single'> extends RACSelectProps<T, M>, SelectOwnProps {
  /**
   * Classes added after the identity class `abmex-Select` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Select'
   */
  className?: RACSelectProps<T, M>['className'];
  ref?: Ref<HTMLDivElement>;
}
export type SelectLabelProps = LabelProps;
export type SelectTriggerProps = ButtonProps;
export interface SelectValueProps<T extends object = object> extends RACSelectValueProps<T> {
  ref?: Ref<HTMLSpanElement>;
}
export interface SelectIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
}
export type SelectPopoverProps = PopoverProps;
export type SelectListBoxProps<T extends object = object> = ListBoxProps<T>;
export type SelectDescriptionProps = Omit<TextProps, 'slot'>;
export type SelectFieldErrorProps = FieldErrorProps;

/** RAC Select's selection modes. */
type SelectMode = 'single' | 'multiple';

const [Scope, usePart] = createCompoundContext<StyleContract>('Select');

function Root<T extends object, M extends SelectMode = 'single'>(input: SelectProps<T, M>) {
  const { unstyled, className, ...props } = useDefaults('Select', input);
  return (
    <Scope value={{ unstyled }}>
      <RACSelect<T, M> data-slot="select" {...props} className={composeClassName<SelectRenderProps>(className, unstyled, 'abmex-Select', () => styles.root())} />
    </Scope>
  );
}

function Indicator({ className, children, ...props }: SelectIndicatorProps) {
  const { unstyled } = usePart('Indicator');
  const state = useContext(SelectStateContext);
  return (
    <span
      aria-hidden="true"
      data-slot="select-indicator"
      data-rac=""
      data-open={state?.isOpen || undefined}
      {...props}
      className={mergeClassName(className, unstyled, 'abmex-Select-Indicator', styles.indicator())}
    >
      {children ?? (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
          <path d="M3.5 6 8 10.5 12.5 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

/** `Select` (root) with `.Label`, `.Trigger`, `.Value`, `.Indicator`, `.Popover`, `.ListBox`, `.Description`, `.FieldError`. */
export const Select = Object.assign(Root, {
  Label: partOf<SelectLabelProps>(usePart, 'Select', 'Label', Label, { defaults: styles.label() }),
  Trigger: partOf<SelectTriggerProps>(usePart, 'Select', 'Trigger', Button, { preset: { variant: 'outline' }, defaults: styles.trigger() }),
  Value: partOf<SelectValueProps>(usePart, 'Select', 'Value', RACSelectValue, { rac: true, defaults: styles.value() }) as <T extends object>(props: SelectValueProps<T>) => ReactElement,
  Indicator,
  Popover: partOf<SelectPopoverProps>(usePart, 'Select', 'Popover', Popover, { defaults: styles.popover() }),
  ListBox: partOf<SelectListBoxProps>(usePart, 'Select', 'ListBox', ListBox, { defaults: styles.listBox() }) as <T extends object>(props: SelectListBoxProps<T>) => ReactElement,
  Description: partOf<SelectDescriptionProps>(usePart, 'Select', 'Description', Text as (props: SelectDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted' },
    defaults: styles.description(),
  }),
  FieldError: partOf<SelectFieldErrorProps>(usePart, 'Select', 'FieldError', FieldError, { defaults: styles.fieldError() }),
});
