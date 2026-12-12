// TokenField: a compound on RAC TokenField (text mixed with tokens). RAC owns
// the value, token segments, editing and keyboard behaviour, and labels the
// input through LabelContext and TextContext slots. Pattern-only RAC pieces are
// dot parts (CCC-6): Input (TokenInput), Token. The label is the ABMEX Label,
// help text the ABMEX Text in RAC's "description" slot.
//
// Parts: Label, Input, Token, Description.
import type { ReactElement, Ref } from 'react';
import {
  Token as RACToken,
  TokenField as RACTokenField,
  TokenInput as RACTokenInput,
  type TokenFieldProps as RACTokenFieldProps,
  type TokenFieldRenderProps,
  type TokenFieldValue,
  type TokenInputProps as RACTokenInputProps,
  type TokenProps as RACTokenProps,
} from 'react-aria-components/TokenField';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { inputVariants } from '../Input/Input';
import { Label, type LabelProps } from '../Label/Label';
import { Text, type TextProps } from '../Text/Text';

/** TokenField's look as a recipe, one function per part (OD-1); the input looks like Input. */
export const tokenFieldVariants = tv({
  slots: {
    root: 'flex flex-col gap-1',
    input: `${inputVariants()} h-auto min-h-8 py-1 whitespace-pre-wrap focus:not-hover:not-invalid:border-focus`,
    token: 'inline-flex items-center rounded-base bg-primary-soft px-1 text-primary-soft-fg',
    description: 'text-sm',
  },
});
const styles = tokenFieldVariants();

export type TokenFieldOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { TokenField?: TokenFieldOwnProps }
}

export interface TokenFieldProps<T extends TokenFieldValue = TokenFieldValue> extends RACTokenFieldProps<T>, TokenFieldOwnProps {
  /**
   * Classes added after the identity class `abmex-TokenField` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-TokenField'
   */
  className?: RACTokenFieldProps<T>['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface TokenFieldInputProps<T extends TokenFieldValue = TokenFieldValue> extends RACTokenInputProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface TokenFieldTokenProps extends RACTokenProps {
  ref?: Ref<HTMLSpanElement>;
}
export type TokenFieldDescriptionProps = TextProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('TokenField');

function Root<T extends TokenFieldValue = TokenFieldValue>(input: TokenFieldProps<T>) {
  const { unstyled, className, ...props } = useDefaults('TokenField', input);
  return (
    <Scope value={{ unstyled }}>
      <RACTokenField<T> data-slot="token-field" {...props} className={composeClassName<TokenFieldRenderProps>(className, unstyled, 'abmex-TokenField', () => styles.root())} />
    </Scope>
  );
}

/** `TokenField` (root) with `.Label`, `.Input`, `.Token`, `.Description`. */
export const TokenField = Object.assign(Root, {
  Label: partOf<LabelProps>(usePart, 'TokenField', 'Label', Label),
  Input: partOf<TokenFieldInputProps>(usePart, 'TokenField', 'Input', RACTokenInput, { rac: true, defaults: styles.input() }) as <T extends TokenFieldValue = TokenFieldValue>(props: TokenFieldInputProps<T>) => ReactElement,
  Token: partOf<TokenFieldTokenProps>(usePart, 'TokenField', 'Token', RACToken, { rac: true, defaults: styles.token() }),
  Description: partOf<TokenFieldDescriptionProps>(usePart, 'TokenField', 'Description', Text as (props: TokenFieldDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted' },
    defaults: styles.description(),
  }),
});
