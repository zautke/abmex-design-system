import { useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from 'react';

export type TabIndentSpaces = 2 | 4;

/**
 * Makes Tab in a controlled textarea insert `spaces` spaces at the cursor (replacing
 * any selection) instead of moving focus. Shift+Tab keeps its native behaviour, so
 * focus can always leave (STYLEGUIDE section 5), and IME composition is left alone.
 * React Aria has no equivalent (principle 6); ported from `@abmex/ui` v1 with the
 * same signature. Returns an `onKeyDown` handler; compose it with your own.
 */
export function useTabIndent(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
  value: string,
  setValue: (value: string) => void,
  spaces: TabIndentSpaces = 2,
): (event: KeyboardEvent<HTMLTextAreaElement>) => void {
  // setValue moves the cursor to the end; the wanted position is applied after the DOM update.
  const pendingCursor = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (pendingCursor.current === null || !textareaRef.current) return;
    textareaRef.current.setSelectionRange(pendingCursor.current, pendingCursor.current);
    pendingCursor.current = null;
  }, [value, textareaRef]);

  return (event) => {
    if (event.key !== 'Tab' || event.shiftKey || event.nativeEvent.isComposing) return;
    const el = textareaRef.current;
    if (!el) return;
    event.preventDefault();
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? start;
    pendingCursor.current = start + spaces;
    setValue(value.slice(0, start) + ' '.repeat(spaces) + value.slice(end));
  };
}
