// FormSection: a structural compound with no RAC counterpart: a titled group of
// related fields in a form. It is a native <fieldset>, so the Title (its
// <legend>) names the group for assistive technology and `disabled` disables
// every native control inside it. RAC has no fieldset, and its controls that
// are not native (Slider, ColorArea, date segments…) ignore a fieldset's
// `disabled`, so a disabled section also hands `isDisabled` to RAC's own field
// contexts. Donor: the Braisenly package's FormSection.
//
// Parts (CCC-5, dot notation only):
// - Title       the <legend>
// - Description the ABMEX Text (as <p>) under the title; the fieldset's aria-describedby points at it, so this is a compound
// - Content     the fields
// - Actions     buttons that act on the section, at its end
import { Children, isValidElement, useContext, useId, type Context, type FieldsetHTMLAttributes, type HTMLAttributes, type ReactElement, type ReactNode, type Ref } from 'react';
import { CalendarContext } from 'react-aria-components/Calendar';
import { CheckboxContext } from 'react-aria-components/Checkbox';
import { CheckboxGroupContext } from 'react-aria-components/CheckboxGroup';
import { ColorAreaContext } from 'react-aria-components/ColorArea';
import { ColorFieldContext } from 'react-aria-components/ColorField';
import { ColorSliderContext } from 'react-aria-components/ColorSlider';
import { ColorWheelContext } from 'react-aria-components/ColorWheel';
import { ComboBoxContext } from 'react-aria-components/ComboBox';
import { DateFieldContext } from 'react-aria-components/DateField';
import { DatePickerContext } from 'react-aria-components/DatePicker';
import { DateRangePickerContext } from 'react-aria-components/DateRangePicker';
import { NumberFieldContext } from 'react-aria-components/NumberField';
import { RadioGroupContext } from 'react-aria-components/RadioGroup';
import { RangeCalendarContext } from 'react-aria-components/RangeCalendar';
import { SearchFieldContext } from 'react-aria-components/SearchField';
import { SelectContext } from 'react-aria-components/Select';
import { SliderContext } from 'react-aria-components/Slider';
import { Provider } from 'react-aria-components/slots';
import { SwitchContext } from 'react-aria-components/Switch';
import { TextFieldContext } from 'react-aria-components/TextField';
import { TimeFieldContext } from 'react-aria-components/TimeField';
import { ToggleButtonContext } from 'react-aria-components/ToggleButton';
import { ToggleButtonGroupContext } from 'react-aria-components/ToggleButtonGroup';
import { tv } from 'tailwind-variants';
import { createCompoundContext, mergeClassName, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Text, type TextProps } from '../Text/Text';

/** FormSection's look as a recipe, one function per part (OD-1). */
export const formSectionVariants = tv({
  slots: {
    root: 'm-0 min-w-0 rounded-field border border-border bg-surface p-6 text-fg disabled:opacity-disabled',
    title: 'float-start mb-1 w-full p-0 font-display text-lg font-semibold text-fg-strong',
    description: 'clear-both m-0 text-sm text-fg-muted',
    content: 'clear-both mt-4 flex flex-col gap-4',
    actions: 'clear-both mt-6 flex items-center justify-end gap-2',
  },
});

const styles = formSectionVariants();

/** The props ABMEX adds to the fieldset. `unstyled` on the root reaches every part. */
export type FormSectionOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { FormSection?: FormSectionOwnProps }
}

export interface FormSectionProps extends FieldsetHTMLAttributes<HTMLFieldSetElement>, FormSectionOwnProps {
  /**
   * Classes added after the identity class `abmex-FormSection` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-FormSection'
   */
  className?: string;
  /** Disables every control in the section: the fieldset's own `disabled` for native controls, `isDisabled` through RAC's field contexts for the rest. */
  disabled?: boolean;
  ref?: Ref<HTMLFieldSetElement>;
}

interface PartProps<E extends HTMLElement> extends HTMLAttributes<E>, StyleContract {
  className?: string;
  ref?: Ref<E>;
}

export type FormSectionTitleProps = PartProps<HTMLLegendElement>;
export type FormSectionDescriptionProps = TextProps;
export type FormSectionContentProps = PartProps<HTMLDivElement>;
export type FormSectionActionsProps = PartProps<HTMLDivElement>;

const [Scope, usePart] = createCompoundContext<StyleContract & { descriptionId: string }>('FormSection');

/** RAC field contexts that take `isDisabled`; a disabled section sets it on each, keeping what an outer provider set. */
const FIELD_CONTEXTS = [
  CalendarContext, CheckboxContext, CheckboxGroupContext, ColorAreaContext, ColorFieldContext, ColorSliderContext, ColorWheelContext,
  ComboBoxContext, DateFieldContext, DatePickerContext, DateRangePickerContext, NumberFieldContext, RadioGroupContext, RangeCalendarContext,
  SearchFieldContext, SelectContext, SliderContext, SwitchContext, TextFieldContext, TimeFieldContext, ToggleButtonContext, ToggleButtonGroupContext,
] as unknown as Context<unknown>[];

type Slotted = { slots?: Record<PropertyKey, object> } & Record<string, unknown>;
function disable(outer: unknown): object {
  const value = (outer ?? {}) as Slotted;
  if (!value.slots) return { ...value, isDisabled: true };
  // Reflect.ownKeys keeps RAC's DEFAULT_SLOT, a symbol that Object.entries drops.
  const slots: Record<PropertyKey, object> = {};
  for (const slot of Reflect.ownKeys(value.slots)) slots[slot] = { ...value.slots[slot], isDisabled: true };
  return { ...value, slots };
}

/**
 * Always rendered, so toggling `disabled` updates context values and never remounts the fields (their typed
 * state survives). Enabled, it re-provides each outer value unchanged.
 */
function FieldContexts({ disabled, children }: { disabled: boolean | undefined; children: ReactNode }) {
  // FIELD_CONTEXTS is a constant list, so these useContext calls keep their order.
  const values = FIELD_CONTEXTS.map((context) => {
    const outer = useContext(context);
    return [context, disabled ? disable(outer) : outer] as [Context<unknown>, unknown];
  });
  return <Provider values={values as never}>{children}</Provider>;
}

function Root(input: FormSectionProps) {
  const { unstyled, className, disabled, children, ...props } = useDefaults('FormSection', input);
  const descriptionId = useId();
  // ponytail: only direct children are scanned; a Description wrapped in another element is not wired to aria-describedby.
  const description = Children.toArray(children).find((child) => isValidElement(child) && child.type === Description) as ReactElement<TextProps> | undefined;
  const describedBy = description ? (description.props.id ?? descriptionId) : undefined;
  return (
    <Scope value={{ unstyled, descriptionId }}>
      <fieldset
        data-slot="form-section"
        aria-describedby={describedBy}
        {...props}
        disabled={disabled}
        data-disabled={disabled || undefined}
        className={mergeClassName(className, unstyled, 'abmex-FormSection', styles.root())}
      >
        <FieldContexts disabled={disabled}>{children}</FieldContexts>
      </fieldset>
    </Scope>
  );
}

function Title({ unstyled, className, ...props }: FormSectionTitleProps) {
  const scope = usePart('Title');
  return <legend data-slot="form-section-title" {...props} className={mergeClassName(className, unstyled ?? scope.unstyled, 'abmex-FormSection-Title', styles.title())} />;
}

const DescriptionText = partOf<TextProps>(usePart, 'FormSection', 'Description', Text, { preset: { as: 'p' }, defaults: styles.description() });

function Description(props: FormSectionDescriptionProps) {
  const { descriptionId } = usePart('Description');
  return <DescriptionText {...props} id={props.id ?? descriptionId} />;
}

function Content({ unstyled, className, ...props }: FormSectionContentProps) {
  const scope = usePart('Content');
  return <div data-slot="form-section-content" {...props} className={mergeClassName(className, unstyled ?? scope.unstyled, 'abmex-FormSection-Content', styles.content())} />;
}

function Actions({ unstyled, className, ...props }: FormSectionActionsProps) {
  const scope = usePart('Actions');
  return <div data-slot="form-section-actions" {...props} className={mergeClassName(className, unstyled ?? scope.unstyled, 'abmex-FormSection-Actions', styles.actions())} />;
}

Title.displayName = 'FormSection.Title';
Description.displayName = 'FormSection.Description';
Content.displayName = 'FormSection.Content';
Actions.displayName = 'FormSection.Actions';

/** `FormSection` (root) with `.Title`, `.Description`, `.Content`, `.Actions`; parts are never exported flat (CF-05). */
export const FormSection = Object.assign(Root, { Title, Description, Content, Actions });
