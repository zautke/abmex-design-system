// CopyButton: a compound with no RAC counterpart: the ABMEX Button that copies
// `value` on press and shows `copiedLabel` for `resetAfter` ms. The copy itself
// is an injectable seam (`onCopy`, defaulting to the Clipboard API), so the
// component holds no platform coupling a consumer cannot replace.
import { useEffect, useRef, useState } from 'react';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { CheckGlyph, CopyGlyph, XGlyph } from '../Glyph/Glyph';
import { iconButtonVariants } from '../IconButton/IconButton';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip';
import { VisuallyHidden } from '../VisuallyHidden';

export type CopyButtonOwnProps = StyleContract & Pick<ButtonProps, 'variant' | 'size'>;

declare module '../../contract/contract' {
  interface ComponentDefaults { CopyButton?: CopyButtonOwnProps }
}

export interface CopyButtonProps extends Omit<ButtonProps, 'children' | 'onPress'> {
  /**
   * Classes added after the identity class `abmex-CopyButton` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-CopyButton'
   */
  className?: ButtonProps['className'];
  /** The text to copy. */
  value: string;
  /** @default 'Copy' */
  label?: string;
  /** @default 'Copied' */
  copiedLabel?: string;
  /** How long the confirmation stays, in milliseconds. @default 2000 */
  resetAfter?: number;
  /** Performs the copy. @default navigator.clipboard.writeText */
  onCopy?: (value: string) => Promise<void>;
  /**
   * Let the default copy work on a plain-HTTP origin, where browsers have no Clipboard API, through
   * the deprecated `document.execCommand('copy')`. No effect with your own `onCopy`.
   * @default false
   */
  insecureFallback?: boolean;
  /**
   * A square button with a copy icon, which turns into a check mark, or a cross when the copy fails.
   * `label` (or `aria-label`) names it and shows in its tooltip; the result is announced beside it.
   * @default false
   */
  iconOnly?: boolean;
  /** Announced, and shown in the tooltip, when the copy of an `iconOnly` button fails. @default 'Not copied' */
  failedLabel?: string;
  /** Called when the copy fails. */
  onCopyError?: (error: unknown) => void;
}

const writeToClipboard = (value: string) => navigator.clipboard.writeText(value);

/** The Clipboard API where it exists and allows the write, else a copy command on an off-screen textarea. */
async function writeWithFallback(value: string): Promise<void> {
  try {
    return await writeToClipboard(value);
  } catch {
    const focused = document.activeElement;
    const area = document.createElement('textarea');
    area.value = value;
    area.readOnly = true;
    area.style.cssText = 'position:fixed;inset-block-start:-100%';
    // Beside the focused control, so a dialog's focus containment does not take the focus back.
    (focused?.parentElement ?? document.body).append(area);
    area.focus({ preventScroll: true });
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
    if (!copied) throw new Error('The browser refused the copy');
  }
}

export function CopyButton(input: CopyButtonProps) {
  const { value, label = 'Copy', copiedLabel = 'Copied', resetAfter = 2000, insecureFallback = false, onCopy = insecureFallback ? writeWithFallback : writeToClipboard, onCopyError, iconOnly = false, failedLabel = 'Not copied', className, variant = iconOnly ? 'ghost' : 'outline', size = 'sm', ...props } = useDefaults('CopyButton', input);
  const [result, setResult] = useState<'copied' | 'failed'>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const settle = (next: 'copied' | 'failed') => {
    setResult(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(undefined), resetAfter);
  };
  const name = props['aria-label'] ?? label;
  const Mark = result === 'copied' ? CheckGlyph : result === 'failed' ? XGlyph : CopyGlyph;
  const button = (
    <Button
      data-slot="copy-button"
      variant={variant}
      size={size}
      {...(iconOnly ? { 'aria-label': name } : {})}
      {...props}
      className={(state) => cn('abmex-CopyButton', iconOnly && !props.unstyled && iconButtonVariants({ size }), typeof className === 'function' ? className(state) : className)}
      onPress={async () => {
        try {
          await onCopy(value);
          settle('copied');
        } catch (error) {
          if (iconOnly) settle('failed');
          onCopyError?.(error);
        }
      }}
    >
      {iconOnly ? <Mark unstyled={props.unstyled} /> : <span aria-live="polite">{result === 'copied' ? copiedLabel : label}</span>}
    </Button>
  );
  if (!iconOnly) return button;
  const said = result && (result === 'copied' ? copiedLabel : failedLabel);
  return (
    <>
      <TooltipTrigger>
        {button}
        <Tooltip unstyled={props.unstyled}>{said ?? name}</Tooltip>
      </TooltipTrigger>
      {/* Beside the button: a live region inside a button with an aria-label may not be read. */}
      <VisuallyHidden aria-live="polite">{said}</VisuallyHidden>
    </>
  );
}
