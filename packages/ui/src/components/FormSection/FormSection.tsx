// FormSection — a titled group of related fields in a form. A <fieldset>, so
// the title names the group for assistive technology and `disabled` disables
// every control inside it.
//
//   <FormSection>
//     <FormSection.Title>Profile</FormSection.Title>
//     <FormSection.Description>Shown on your public page.</FormSection.Description>
//     <FormSection.Content>…fields…</FormSection.Content>
//     <FormSection.Actions>…buttons…</FormSection.Actions>
//   </FormSection>
//
// For settings screens, `SettingsSection` stays the lighter heading-and-copy
// layout; FormSection is the general form grouping.

import { createContext, useContext, useId } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Fieldset as EngineFieldset } from '@heroui/react';
import { cn } from '../../utils/cn';
import { mergePartProps, resolveState } from '../../primitives/foundation/contract';
import type { PropBag, StateValue } from '../../primitives/foundation/contract';
import { OrphanPartError, renderElement, splitChildren } from '../../internal/field';
import type { PartProps, RootContractProps } from '../../internal/field';

export interface FormSectionState {
  unstyled: boolean;
  disabled: boolean;
}

export interface FormSectionProps
  extends RootContractProps<FormSectionState, 'fieldset'>,
    Omit<ComponentPropsWithRef<'fieldset'>, 'className' | 'style' | 'children'> {
  /** Disables every control in the section. */
  disabled?: boolean;
  children?: ReactNode;
}

interface SectionContextValue { unstyled: boolean; descriptionId: string }
const SectionContext = createContext<SectionContextValue | null>(null);

function useSection(part: string): SectionContextValue {
  const section = useContext(SectionContext);
  if (!section) throw new OrphanPartError(`FormSection.${part}`, '<FormSection>');
  return section;
}

function Root({ as, unstyled = false, slots, slotProps, className, style, disabled = false, children, ...rest }: FormSectionProps) {
  const descriptionId = useId();
  const state: FormSectionState = { unstyled, disabled };
  const [description] = splitChildren(children, [Description]);
  return (
    <EngineFieldset
      disabled={disabled}
      render={renderElement({
        tag: 'fieldset', slot: 'form-section', unstyled, as, replace: slots?.root,
        classes: 'min-w-0 rounded-field border border-border bg-surface p-6 text-fg shadow-surface data-disabled:opacity-disabled',
        props: mergePartProps(
          { 'data-disabled': disabled || undefined, 'aria-describedby': description.length ? descriptionId : undefined },
          rest as PropBag,
          resolveState(slotProps?.root as StateValue<PropBag, FormSectionState> | undefined, state),
          { className, style },
        ),
      })}
    >
      <SectionContext value={{ unstyled, descriptionId }}>{children}</SectionContext>
    </EngineFieldset>
  );
}

type PartElementProps<E extends 'legend' | 'p' | 'div'> = PartProps & Omit<ComponentPropsWithRef<E>, 'className' | 'style'>;

/** The section's name. Rendered as the fieldset's <legend>. */
function Title({ as, unstyled, className, style, ...rest }: PartElementProps<'legend'>) {
  const section = useSection('Title');
  return (
    <EngineFieldset.Legend
      render={renderElement({
        tag: 'legend', slot: 'form-section-title', unstyled: unstyled ?? section.unstyled, as,
        classes: 'float-start mb-1 w-full text-lg font-semibold text-fg-strong',
        props: { ...rest, className, style },
      })}
    />
  );
}

/** Copy under the title; it describes the group. */
function Description({ as: As = 'p', unstyled, className, style, ...rest }: PartElementProps<'p'>) {
  const section = useSection('Description');
  const plain = unstyled ?? section.unstyled;
  return <As {...rest} id={section.descriptionId} data-slot="form-section-description" className={cn(!plain && 'clear-both text-sm text-fg-muted', className)} style={style} />;
}

/** The fields. */
function Content({ as, unstyled, className, style, ...rest }: PartElementProps<'div'>) {
  const section = useSection('Content');
  return (
    <EngineFieldset.Group
      render={renderElement({
        tag: 'div', slot: 'form-section-content', unstyled: unstyled ?? section.unstyled, as,
        classes: 'clear-both mt-4 flex flex-col gap-4',
        props: { ...rest, className, style },
      })}
    />
  );
}

/** Buttons that act on the section, at its end. */
function Actions({ as, unstyled, className, style, ...rest }: PartElementProps<'div'>) {
  const section = useSection('Actions');
  return (
    <EngineFieldset.Actions
      render={renderElement({
        tag: 'div', slot: 'form-section-actions', unstyled: unstyled ?? section.unstyled, as,
        classes: 'clear-both mt-6 flex items-center justify-end gap-2',
        props: { ...rest, className, style },
      })}
    />
  );
}

export const FormSection = Object.assign(Root, { Title, Description, Content, Actions });
