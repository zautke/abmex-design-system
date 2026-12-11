// Docgen for TokenField's parts (see ./docs.ts).
import { TokenField, type TokenFieldDescriptionProps, type TokenFieldInputProps, type TokenFieldTokenProps } from '../../../components/TokenField/TokenField';
import type { LabelProps } from '../../../components/Label/Label';
import type { Part } from './docs';

/** `TokenField.Label` (the ABMEX Label, RAC Label): names the field. It renders only inside a TokenField. */
export const TokenFieldLabel = TokenField.Label as Part<LabelProps>;
/** `TokenField.Input` (RAC TokenInput): the editable area, styled like Input; its function child renders a `TokenField.Token` for each token segment. It renders only inside a TokenField. */
export const TokenFieldInput = TokenField.Input as Part<TokenFieldInputProps>;
/** `TokenField.Token` (RAC Token): one inline token of the field's value. It renders only from the function child of `TokenField.Input`. */
export const TokenFieldToken = TokenField.Token as Part<TokenFieldTokenProps>;
/** `TokenField.Description` (the ABMEX Text in RAC's "description" slot): help text the field is described by. It renders only inside a TokenField. */
export const TokenFieldDescription = TokenField.Description as Part<TokenFieldDescriptionProps>;
