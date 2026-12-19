// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { useReadlineKeys } from './index';

afterEach(cleanup);

function Field({ initial }: { initial: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(initial);
  const onKeyDown = useReadlineKeys(ref, value, setValue);
  return <textarea ref={ref} aria-label="Text" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} />;
}

/** Renders `text` with the cursor at `|`, presses `keys` in turn, returns the text with `|` at the cursor. */
function run(text: string, ...keys: string[]): string {
  cleanup();
  const at = text.indexOf('|');
  render(<Field initial={text.replace('|', '')} />);
  const box = screen.getByRole<HTMLTextAreaElement>('textbox');
  box.setSelectionRange(at, at);
  for (const key of keys) {
    const [mod, k] = key.split('-') as ['C' | 'M', string];
    fireEvent.keyDown(box, { key: k, ctrlKey: mod === 'C', altKey: mod === 'M' });
  }
  return box.value.slice(0, box.selectionStart) + '|' + box.value.slice(box.selectionStart);
}

describe('useReadlineKeys (v1 key map on ui-v2)', () => {
  it('moves the cursor: Ctrl+A, Ctrl+E within the logical line, Ctrl+B, Alt+B, Alt+F by words', () => {
    expect(run('one\ntwo th|ree\nfour', 'C-a')).toBe('one\n|two three\nfour');
    expect(run('one\ntwo th|ree\nfour', 'C-e')).toBe('one\ntwo three|\nfour');
    expect(run('ab|c', 'C-b')).toBe('a|bc');
    expect(run('|abc', 'C-b')).toBe('|abc');
    expect(run('foo bar_baz qu|x', 'M-b', 'M-b')).toBe('foo |bar_baz qux');
    expect(run('fo|o, bar', 'M-f', 'M-f')).toBe('foo, bar|');
  });

  it('kills to end of line, and at the end of a line kills the line break', () => {
    expect(run('hello |world\nnext', 'C-k')).toBe('hello |\nnext');
    expect(run('hello|\nnext', 'C-k')).toBe('hello|next');
  });

  it('kills to line start, the word before (Ctrl+W) and after (Alt+D)', () => {
    expect(run('a\nhello wo|rld', 'C-u')).toBe('a\n|rld');
    expect(run('hello world|', 'C-w')).toBe('hello |');
    expect(run('hello |big world', 'M-d')).toBe('hello | world');
  });

  it('deletes forward (Ctrl+D) and back (Ctrl+H), and does nothing at the ends', () => {
    expect(run('ab|cd', 'C-d')).toBe('ab|d');
    expect(run('ab|cd', 'C-h')).toBe('a|cd');
    expect(run('abc|', 'C-d')).toBe('abc|');
    expect(run('|abc', 'C-h')).toBe('|abc');
  });

  it('yanks the last kill; consecutive kills collect in readline order, and any other key starts a new kill', () => {
    expect(run('one two three|', 'C-w', 'C-w', 'C-y')).toBe('one two three|');
    expect(run('|one two three', 'M-d', 'M-d', 'C-y')).toBe('one two| three');
    expect(run('one two three|', 'C-w', 'C-b', 'C-w', 'C-y')).toBe('one two| ');
    expect(run('abc|', 'C-y')).toBe('abc|');
  });

  it('leaves other keys and IME composition alone', () => {
    render(<Field initial="abc" />);
    const box = screen.getByRole<HTMLTextAreaElement>('textbox');
    box.setSelectionRange(3, 3);
    expect(fireEvent.keyDown(box, { key: 'k', ctrlKey: true, isComposing: true })).toBe(true);
    expect(fireEvent.keyDown(box, { key: 'k', ctrlKey: true, altKey: true })).toBe(true);
    expect(fireEvent.keyDown(box, { key: 'x' })).toBe(true);
    expect(box.value).toBe('abc');
    expect(fireEvent.keyDown(box, { key: 'u', ctrlKey: true })).toBe(false); // handled: default prevented
    expect(box.value).toBe('');
  });
});
