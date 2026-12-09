// ColorField: a compound on RAC ColorField (a hex value, or one channel). RAC
// owns parsing, stepping with the arrow keys, ids and validation, and hands
// them to its children through LabelContext, InputContext, TextContext slots
// and FieldErrorContext (CCC-7).
//
// Parts: Label, Input, Description, FieldError.
import type { ReactElement, Ref } from 'react';
import { ColorField as RACColorField, type ColorFieldProps as RACColorFieldProps, type ColorFieldRenderProps } from 'react-aria-components/ColorField';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { FieldError, type FieldErrorProps } from '../FieldError/FieldError';
import { Input, type InputProps } from '../Input/Input';
import { Label, type LabelProps } from '../Label/Label';
import { Text, type TextProps } from '../Text/Text';

/** ColorField's look as a recipe, one function per part (OD-1). */
export const colorFieldVariants = tv({ slots: { root: 'flex flex-col gap-1', input: 'font-mono', description: 'text-sm' } });
const styles = colorFieldVariants();

export type ColorFieldOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ColorField?: ColorFieldOwnProps }
}

export interface ColorFieldProps extends RACColorFieldProps, ColorFieldOwnProps {
  /**
   * Classes added after the identity class `abmex-ColorField` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ColorField'
   */
  className?: RACColorFieldProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export type ColorFieldDescriptionProps = Omit<TextProps, 'slot'>;

const [Scope, usePart] = createCompoundContext<StyleContract>('ColorField');

function Root(input: ColorFieldProps) {
  const { unstyled, className, ...props } = useDefaults('ColorField', input);
  return (
    <Scope value={{ unstyled }}>
      <RACColorField data-slot="color-field" {...props} className={composeClassName<ColorFieldRenderProps>(className, unstyled, 'abmex-ColorField', () => styles.root())} />
    </Scope>
  );
}

/** `ColorField` (root) with `.Label`, `.Input`, `.Description`, `.FieldError`. */
export const ColorField = Object.assign(Root, {
  Label: partOf<LabelProps>(usePart, 'ColorField', 'Label', Label),
  Input: partOf<InputProps>(usePart, 'ColorField', 'Input', Input, { defaults: styles.input() }),
  Description: partOf<ColorFieldDescriptionProps>(usePart, 'ColorField', 'Description', Text as (props: ColorFieldDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted' },
    defaults: styles.description(),
  }),
  FieldError: partOf<FieldErrorProps>(usePart, 'ColorField', 'FieldError', FieldError),
});
