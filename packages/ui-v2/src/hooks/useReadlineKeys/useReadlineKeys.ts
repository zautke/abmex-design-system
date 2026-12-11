import { useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from 'react';

// Readline word boundaries: a word is a run of \w (letters, digits, underscore).
function wordStartBefore(text: string, pos: number): number {
  let i = pos;
  while (i > 0 && !/\w/.test(text[i - 1]!)) i--;
  while (i > 0 && /\w/.test(text[i - 1]!)) i--;
  return i;
}

function wordEndAfter(text: string, pos: number): number {
  let i = pos;
  while (i < text.length && !/\w/.test(text[i]!)) i++;
  while (i < text.length && /\w/.test(text[i]!)) i++;
  return i;
}

/**
 * Readline (Emacs) editing keys for a controlled textarea. Returns an `onKeyDown`
 * handler; compose it with your own. React Aria has no equivalent (principle 6);
 * ported from `@abmex/ui` v1 with the same signature and key map:
 *
 * | Keys | Action |
 * |---|---|
 * | Ctrl+A, Ctrl+E | cursor to start, end of the line |
 * | Ctrl+B | cursor back one character |
 * | Alt+B, Alt+F | cursor back, forward one word |
 * | Ctrl+K | kill to the end of the line (at the end, kill the line break) |
 * | Ctrl+U | kill to the start of the line |
 * | Ctrl+W, Alt+D | kill the word before, after the cursor |
 * | Ctrl+D, Ctrl+H | delete the character after, before the cursor |
 * | Ctrl+Y | yank (insert) the last kill |
 *
 * Consecutive kills collect in one kill buffer, as in readline: a kill after the
 * cursor appends, a kill before it prepends. Keys pressed during
 * IME composition are ignored. Lines are the logical lines between `\n`.
 */
export function useReadlineKeys(
  textareaRef: RefObject<HTMLTextAreaElement | null>,
  value: string,
  setValue: (value: string) => void,
): (event: KeyboardEvent<HTMLTextAreaElement>) => void {
  const killBuffer = useRef('');
  const lastWasKill = useRef(false);
  // setValue moves the cursor to the end; the wanted position is applied after the DOM update.
  const pendingCursor = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (pendingCursor.current === null || !textareaRef.current) return;
    textareaRef.current.setSelectionRange(pendingCursor.current, pendingCursor.current);
    pendingCursor.current = null;
  }, [value, textareaRef]);

  return (event) => {
    if (event.nativeEvent.isComposing) return;
    const el = textareaRef.current;
    if (!el) return;
    const { ctrlKey, altKey, key } = event;
    const command = ctrlKey && !altKey ? `C-${key}` : altKey && !ctrlKey ? `M-${key}` : '';
    const cursor = el.selectionStart ?? 0;
    const lineStart = value.lastIndexOf('\n', cursor - 1) + 1;
    const nextBreak = value.indexOf('\n', cursor);
    const lineEnd = nextBreak === -1 ? value.length : nextBreak;
    const appendKill = lastWasKill.current;
    lastWasKill.current = false;

    const move = (pos: number) => el.setSelectionRange(pos, pos);
    const edit = (from: number, to: number, insert: string, cursorAt: number) => {
      pendingCursor.current = cursorAt;
      setValue(value.slice(0, from) + insert + value.slice(to));
    };
    const kill = (from: number, to: number) => {
      const text = value.slice(from, to);
      // A kill before the cursor goes in front of the buffer, as in readline (v1 always appended).
      killBuffer.current = !appendKill ? text : to === cursor && from < cursor ? text + killBuffer.current : killBuffer.current + text;
      lastWasKill.current = true;
      edit(from, to, '', from);
    };

    switch (command) {
      case 'C-a': move(lineStart); break;
      case 'C-e': move(lineEnd); break;
      case 'C-b': move(Math.max(0, cursor - 1)); break;
      case 'M-b': move(wordStartBefore(value, cursor)); break;
      case 'M-f': move(wordEndAfter(value, cursor)); break;
      case 'C-k': kill(cursor, cursor === lineEnd && nextBreak !== -1 ? nextBreak + 1 : lineEnd); break;
      case 'C-u': kill(lineStart, cursor); break;
      case 'C-w': kill(wordStartBefore(value, cursor), cursor); break;
      case 'M-d': kill(cursor, wordEndAfter(value, cursor)); break;
      case 'C-d': if (cursor < value.length) edit(cursor, cursor + 1, '', cursor); break;
      case 'C-h': if (cursor > 0) edit(cursor - 1, cursor, '', cursor - 1); break;
      case 'C-y': if (killBuffer.current) edit(cursor, cursor, killBuffer.current, cursor + killBuffer.current.length); break;
      default: return;
    }
    event.preventDefault();
  };
}
