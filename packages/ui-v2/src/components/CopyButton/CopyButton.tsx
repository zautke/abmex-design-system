// CopyButton: a compound with no RAC counterpart: the ABMEX Button that copies
// `value` on press and shows `copiedLabel` for `resetAfter` ms. The copy itself
// is an injectable seam (`onCopy`, defaulting to the Clipboard API), so the
// component holds no platform coupling a consumer cannot replace.
import { useEffect, useRef, useState } from 'react';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';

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
  const { value, label = 'Copy', copiedLabel = 'Copied', resetAfter = 2000, insecureFallback = false, onCopy = insecureFallback ? writeWithFallback : writeToClipboard, onCopyError, className, variant = 'outline', size = 'sm', ...props } = useDefaults('CopyButton', input);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <Button
      data-slot="copy-button"
      variant={variant}
      size={size}
      {...props}
      className={(state) => cn('abmex-CopyButton', typeof className === 'function' ? className(state) : className)}
      onPress={async () => {
        try {
          await onCopy(value);
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(false), resetAfter);
        } catch (error) {
          onCopyError?.(error);
        }
      }}
    >
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </Button>
  );
}
