import type { DOMAttributes, RefObject } from 'react';
import { useButton } from 'react-aria/useButton';
import { useLink } from 'react-aria/useLink';
import type { PressEvent } from 'react-aria/usePress';

export interface ButtonBehaviorInput {
  /** Disables the element: no action, and `aria-disabled` (or `disabled` on a native button). */
  disabled: boolean;
  /** `button` for a native `<button>`, `link` for a native `<a href>`, `custom` for any other element, which gets `role="button"` and a tab stop. */
  semantics: 'button' | 'link' | 'custom';
  /** Called once per activation: pointer, touch, Enter, or Space (Space on buttons only). */
  onAction?: (event: PressEvent) => void;
}

/**
 * `@abmex/ui` v1's useButtonBehavior on React Aria (principle 6: one of each).
 * React Aria's `useButton` (and `useLink` for native links) already does this job,
 * better: press events across pointer, touch and keyboard, the right role, tab stop
 * and disabled state. This is a thin wrapper that keeps v1's input names, so v1
 * code moves over by changing the import; new code calls `useButton` directly.
 *
 * Differences from v1: `onAction` receives React Aria's `PressEvent`; the returned
 * props include `role`, `tabIndex` and `aria-disabled`; combine your own handlers
 * with React Aria's `mergeProps` instead of passing them in.
 */
export function useButtonBehavior({ disabled, semantics, onAction }: ButtonBehaviorInput, ref: RefObject<HTMLElement | null>): DOMAttributes<HTMLElement> {
  const { buttonProps } = useButton({ elementType: semantics === 'button' ? 'button' : 'div', isDisabled: disabled, onPress: onAction }, ref);
  const { linkProps } = useLink({ elementType: 'a', isDisabled: disabled, onPress: onAction }, ref);
  return semantics === 'link' ? linkProps : buttonProps;
}
