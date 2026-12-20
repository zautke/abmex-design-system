// FormSection: a structural compound with no RAC counterpart: a titled group of
// related fields in a form. It is a native <fieldset>, so the Title (its
// <legend>) names the group for assistive technology and `disabled` disables
// every native control inside it. RAC has no fieldset; nothing here
// re-implements RAC behaviour. Donor: the Braisenly package's FormSection.
//
// Parts (CCC-5, dot notation only):
// - Title       the <legend>
// - Description the ABMEX Text (as <p>) under the title; the fieldset's aria-describedby points at it, so this is a compound
// - Content     the fields
// - Actions     buttons that act on the section, at its end
import { Children, isValidElement, useId, type FieldsetHTMLAttributes, type HTMLAttributes, type Ref } from 'react';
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
  /** Disables every native control in the section (the fieldset's own `disabled`). */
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

function Root(input: FormSectionProps) {
  const { unstyled, className, disabled, children, ...props } = useDefaults('FormSection', input);
  const descriptionId = useId();
  // ponytail: only direct children are scanned; a Description wrapped in another element is not wired to aria-describedby.
  const described = Children.toArray(children).some((child) => isValidElement(child) && child.type === Description);
  return (
    <Scope value={{ unstyled, descriptionId }}>
      <fieldset
        data-slot="form-section"
        aria-describedby={described ? descriptionId : undefined}
        {...props}
        disabled={disabled}
        data-disabled={disabled || undefined}
        className={mergeClassName(className, unstyled, 'abmex-FormSection', styles.root())}
      >
        {children}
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
  return <DescriptionText {...props} id={descriptionId} />;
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
