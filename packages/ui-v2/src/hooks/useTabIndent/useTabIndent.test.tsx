// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { useTabIndent, type TabIndentSpaces } from './index';

afterEach(cleanup);

function Field({ initial, spaces }: { initial: string; spaces?: TabIndentSpaces }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState(initial);
  const onKeyDown = useTabIndent(ref, value, setValue, spaces);
  return <textarea ref={ref} aria-label="Code" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} />;
}

function setup(initial: string, start: number, end = start, spaces?: TabIndentSpaces) {
  render(<Field initial={initial} spaces={spaces} />);
  const box = screen.getByRole<HTMLTextAreaElement>('textbox');
  box.setSelectionRange(start, end);
  return box;
}

describe('useTabIndent (v1 behaviour on ui-v2)', () => {
  it('Tab inserts two spaces at the cursor by default and puts the cursor after them', () => {
    const box = setup('ab', 1);
    expect(fireEvent.keyDown(box, { key: 'Tab' })).toBe(false);
    expect(box.value).toBe('a  b');
    expect([box.selectionStart, box.selectionEnd]).toEqual([3, 3]);
  });

  it('replaces a selection, and inserts four spaces when asked', () => {
    const box = setup('abcd', 1, 3, 4);
    fireEvent.keyDown(box, { key: 'Tab' });
    expect(box.value).toBe('a    d');
    expect(box.selectionStart).toBe(5);
  });

  it('keeps Shift+Tab native so focus can leave, and ignores other keys and IME composition', () => {
    const box = setup('ab', 1);
    expect(fireEvent.keyDown(box, { key: 'Tab', shiftKey: true })).toBe(true);
    expect(fireEvent.keyDown(box, { key: 'Tab', isComposing: true })).toBe(true);
    expect(fireEvent.keyDown(box, { key: 'Enter' })).toBe(true);
    expect(box.value).toBe('ab');
  });
});
