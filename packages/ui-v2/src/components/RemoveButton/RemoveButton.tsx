// RemoveButton: a compound with no RAC counterpart: the ABMEX Button holding a small X glyph, round, named by
// `label` (required, because the X has no text). Where it sits is the caller's `className` (a chip's corner, a
// row's end); every Button prop passes through.
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { XGlyph } from '../Glyph/Glyph';

export type RemoveButtonOwnProps = StyleContract & Pick<ButtonProps, 'variant' | 'size'>;

declare module '../../contract/contract' {
  interface ComponentDefaults { RemoveButton?: RemoveButtonOwnProps }
}

export interface RemoveButtonProps extends Omit<ButtonProps, 'children' | 'aria-label'> {
  /**
   * Classes added after the identity class `abmex-RemoveButton` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-RemoveButton'
   */
  className?: ButtonProps['className'];
  /** The accessible name, for example "Remove report.pdf". */
  label: string;
}

export function RemoveButton(input: RemoveButtonProps) {
  const { label, className, variant = 'ghost', size = 'sm', unstyled, ...props } = useDefaults('RemoveButton', input);
  return (
    <Button
      data-slot="remove-button"
      aria-label={label}
      variant={variant}
      size={size}
      unstyled={unstyled}
      {...props}
      className={(state) => cn('abmex-RemoveButton', !unstyled && 'size-6 rounded-full p-0 text-fg-muted hover:text-fg', typeof className === 'function' ? className(state) : className)}
    >
      <XGlyph className={cn(!unstyled && 'size-3')} strokeWidth={2.5} unstyled={unstyled} />
    </Button>
  );
}
