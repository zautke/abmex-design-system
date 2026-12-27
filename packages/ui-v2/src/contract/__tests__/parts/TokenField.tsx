// Docgen for TokenField's parts (see ./docs.ts).
import { TokenField, type TokenFieldDescriptionProps, type TokenFieldInputProps, type TokenFieldTokenProps } from '../../../components/TokenField/TokenField';
import type { LabelProps } from '../../../components/Label/Label';
import type { Part } from './docs';

/** `TokenField.Label` (the ABMEX Label, RAC Label): names the field. It renders only inside a TokenField. */
export const TokenFieldLabel = TokenField.Label as Part<LabelProps, {
  /**
   * Classes added after the identity class `abmex-TokenField-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-TokenField-Label'
   */
  className?: LabelProps['className'];
}>;
/** `TokenField.Input` (RAC TokenInput): the editable area, styled like Input; its function child renders a `TokenField.Token` for each token segment. It renders only inside a TokenField. */
export const TokenFieldInput = TokenField.Input as Part<TokenFieldInputProps, {
  /**
   * Classes added after the identity class `abmex-TokenField-Input` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-TokenField-Input'
   */
  className?: TokenFieldInputProps['className'];
}>;
/** `TokenField.Token` (RAC Token): one inline token of the field's value. It renders only from the function child of `TokenField.Input`. */
export const TokenFieldToken = TokenField.Token as Part<TokenFieldTokenProps, {
  /**
   * Classes added after the identity class `abmex-TokenField-Token` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-TokenField-Token'
   */
  className?: TokenFieldTokenProps['className'];
}>;
/** `TokenField.Description` (the ABMEX Text in RAC's "description" slot): help text the field is described by. It renders only inside a TokenField. */
export const TokenFieldDescription = TokenField.Description as Part<TokenFieldDescriptionProps, {
  /**
   * Classes added after the identity class `abmex-TokenField-Description` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-TokenField-Description'
   */
  className?: TokenFieldDescriptionProps['className'];
}>;
