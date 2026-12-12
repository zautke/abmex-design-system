// Keyboard: an atom on RAC Keyboard (<kbd>), the shortcut hint RAC's MenuItem
// routes through KeyboardContext. Standalone because RAC reuses it.
import type { ComponentProps, Ref } from 'react';
import { Keyboard as RACKeyboard } from 'react-aria-components/Keyboard';

// RAC 1.23 does not export KeyboardProps from its Keyboard entry.
type RACKeyboardProps = Omit<ComponentProps<typeof RACKeyboard>, 'ref'>;
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Keyboard's look as a recipe (OD-1). */
export const keyboardVariants = tv({ base: 'ms-auto font-mono text-sm text-fg-muted' });

export type KeyboardOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Keyboard?: KeyboardOwnProps }
}

export interface KeyboardProps extends RACKeyboardProps, KeyboardOwnProps {
  /**
   * Classes added after the identity class `abmex-Keyboard` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Keyboard'
   */
  className?: RACKeyboardProps['className'];
  ref?: Ref<HTMLElement>;
}

export function Keyboard(input: KeyboardProps) {
  const { unstyled, className, ...props } = useDefaults('Keyboard', input);
  return <RACKeyboard data-slot="keyboard" {...props} className={mergeClassName(className, unstyled, 'abmex-Keyboard', keyboardVariants())} />;
}
