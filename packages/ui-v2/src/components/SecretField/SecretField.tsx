// SecretField: a compound with no RAC counterpart: the ABMEX TextField (label, a password Input, an optional
// description) with a Show/Hide toggle Button drawn on the input's end. The toggle is named "Show <label>" or
// "Hide <label>". The reveal state is controlled (`isRevealed` + `onRevealChange`) or uncontrolled
// (`defaultRevealed`). Everything else (value, onChange, isDisabled, isInvalid, onBlur, name...) is TextField's.
import { useState, type ReactNode } from 'react';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { Button } from '../Button/Button';
import { EyeGlyph, EyeOffGlyph } from '../Glyph/Glyph';
import { TextField, type TextFieldProps } from '../TextField/TextField';

export type SecretFieldOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { SecretField?: SecretFieldOwnProps }
}

export interface SecretFieldProps extends Omit<TextFieldProps, 'children' | 'type'> {
  /**
   * Classes added after the identity class `abmex-SecretField` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-SecretField'
   */
  className?: TextFieldProps['className'];
  /** The visible label; the toggle's name is "Show <label>" / "Hide <label>". */
  label: string;
  /** Help text under the input. */
  description?: ReactNode;
  placeholder?: string;
  /** Whether the secret is shown as text (controlled). */
  isRevealed?: boolean;
  /** Whether the secret starts shown (uncontrolled). @default false */
  defaultRevealed?: boolean;
  /** Called with the next state when the toggle is pressed. */
  onRevealChange?: (isRevealed: boolean) => void;
}

export function SecretField(input: SecretFieldProps) {
  const { label, description, placeholder, isRevealed, defaultRevealed = false, onRevealChange, className, unstyled, ...props } = useDefaults('SecretField', input);
  const [inner, setInner] = useState(defaultRevealed);
  const revealed = isRevealed ?? inner;
  return (
    <TextField
      data-slot="secret-field"
      unstyled={unstyled}
      {...props}
      className={(state) => cn('abmex-SecretField', !unstyled && 'w-full', typeof className === 'function' ? className(state) : className)}
    >
      <TextField.Label>{label}</TextField.Label>
      <div className={cn(!unstyled && 'relative')}>
        <TextField.Input
          type={revealed ? 'text' : 'password'}
          {...(placeholder ? { placeholder } : {})}
          spellCheck={false}
          autoComplete="off"
          className={cn(!unstyled && 'pr-9 font-mono')}
        />
        <Button
          unstyled={unstyled}
          variant="ghost"
          size="sm"
          isDisabled={props.isDisabled ?? false}
          aria-label={`${revealed ? 'Hide' : 'Show'} ${label}`}
          onPress={() => {
            setInner(!revealed);
            onRevealChange?.(!revealed);
          }}
          className={cn(!unstyled && 'absolute inset-y-0 right-0 h-full w-8 px-0')}
        >
          {revealed ? <EyeOffGlyph unstyled={unstyled} className={cn(!unstyled && 'size-3')} /> : <EyeGlyph unstyled={unstyled} className={cn(!unstyled && 'size-3')} />}
        </Button>
      </div>
      {description ? <TextField.Description>{description}</TextField.Description> : null}
    </TextField>
  );
}
