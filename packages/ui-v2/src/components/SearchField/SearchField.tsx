// SearchField: a compound on RAC SearchField. RAC's root owns the value,
// Escape-to-clear, submit, ids and validation; its children get them through
// LabelContext, InputContext, ButtonContext (the clear button, unslotted),
// TextContext slots and FieldErrorContext (CCC-7).
//
// Parts: Label, Input, Button (the clear button), Description, FieldError.
import type { ReactElement, Ref } from 'react';
import { SearchField as RACSearchField, type SearchFieldProps as RACSearchFieldProps, type SearchFieldRenderProps } from 'react-aria-components/SearchField';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { FieldError, type FieldErrorProps } from '../FieldError/FieldError';
import { Input, type InputProps } from '../Input/Input';
import { Label, type LabelProps } from '../Label/Label';
import { Text, type TextProps } from '../Text/Text';

/** SearchField's look as a recipe, one function per part (OD-1). */
export const searchFieldVariants = tv({
  slots: { root: 'group flex flex-col gap-1', label: '', input: '[&::-webkit-search-cancel-button]:hidden', button: 'group-data-empty:hidden', description: 'text-sm', fieldError: '' },
});
const styles = searchFieldVariants();

export type SearchFieldOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { SearchField?: SearchFieldOwnProps }
}

export interface SearchFieldProps extends RACSearchFieldProps, SearchFieldOwnProps {
  /**
   * Classes added after the identity class `abmex-SearchField` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-SearchField'
   */
  className?: RACSearchFieldProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export type SearchFieldLabelProps = LabelProps;
export type SearchFieldInputProps = InputProps;
export type SearchFieldButtonProps = ButtonProps;
export type SearchFieldDescriptionProps = Omit<TextProps, 'slot'>;
export type SearchFieldFieldErrorProps = FieldErrorProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('SearchField');

function Root(input: SearchFieldProps) {
  const { unstyled, className, ...props } = useDefaults('SearchField', input);
  return (
    <Scope value={{ unstyled }}>
      <RACSearchField data-slot="search-field" {...props} className={composeClassName<SearchFieldRenderProps>(className, unstyled, 'abmex-SearchField', () => styles.root())} />
    </Scope>
  );
}

/** `SearchField` (root) with `.Label`, `.Input`, `.Button` (clear), `.Description`, `.FieldError`. */
export const SearchField = Object.assign(Root, {
  Label: partOf<SearchFieldLabelProps>(usePart, 'SearchField', 'Label', Label),
  Input: partOf<SearchFieldInputProps>(usePart, 'SearchField', 'Input', Input, { defaults: styles.input() }),
  Button: partOf<SearchFieldButtonProps>(usePart, 'SearchField', 'Button', Button, { preset: { variant: 'ghost', size: 'sm' }, defaults: styles.button() }),
  Description: partOf<SearchFieldDescriptionProps>(usePart, 'SearchField', 'Description', Text as (props: SearchFieldDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted' },
    defaults: styles.description(),
  }),
  FieldError: partOf<SearchFieldFieldErrorProps>(usePart, 'SearchField', 'FieldError', FieldError),
});
