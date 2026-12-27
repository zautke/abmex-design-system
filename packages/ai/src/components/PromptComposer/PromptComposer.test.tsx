// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PromptComposer, type PromptComposerProps } from './index';

afterEach(cleanup);

function setup(props: Partial<PromptComposerProps> = {}) {
  const calls = { onChange: vi.fn(), onSend: vi.fn(), onStop: vi.fn() };
  const view = render(<PromptComposer value="" streaming={false} disabled={false} {...calls} {...props} />);
  return { calls, view, box: screen.getByLabelText('Chat input') as HTMLTextAreaElement };
}

const png = new File(['x'], 'a.png', { type: 'image/png' });

describe('PromptComposer (on ui-v2 TextArea and sibling parts)', () => {
  it('reports typing through onChange and shows the binding-aware placeholder', () => {
    const { calls, box } = setup();
    expect(box.placeholder).toContain('⏎ to send');
    fireEvent.change(box, { target: { value: 'hello' } });
    expect(calls.onChange).toHaveBeenCalledWith('hello');
    cleanup();
    expect(setup({ shiftEnterToSend: true }).box.placeholder).toContain('⇧+⏎ to send');
  });

  it('Enter and the Send button submit the trimmed text; Shift+Enter does not', () => {
    const { calls, box } = setup({ value: '  hi  ' });
    fireEvent.keyDown(box, { key: 'Enter', shiftKey: true });
    expect(calls.onSend).not.toHaveBeenCalled();
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(calls.onSend).toHaveBeenLastCalledWith('hi');
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));
    expect(calls.onSend).toHaveBeenCalledTimes(2);
  });

  it('empty text disables Send and Enter sends nothing; a ready attachment allows an empty send', () => {
    const { calls, box } = setup();
    expect((screen.getByRole('button', { name: 'Send message' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(calls.onSend).not.toHaveBeenCalled();
    cleanup();
    const ready = setup({ attachments: [{ id: 'a', name: 'a.png', status: 'ready', previewUrl: 'data:image/png;base64,AA==' }] });
    fireEvent.keyDown(ready.box, { key: 'Enter' });
    expect(ready.calls.onSend).toHaveBeenCalledWith('');
  });

  it('a pending attachment holds Send disabled', () => {
    setup({ value: 'text', attachments: [{ id: 'a', name: 'a.png', status: 'pending' }] });
    expect((screen.getByRole('button', { name: 'Send message' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('streaming swaps Send for Stop and locks the textarea', () => {
    const { calls, box } = setup({ streaming: true });
    expect(box.disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Send message' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Stop generation' }));
    expect(calls.onStop).toHaveBeenCalledTimes(1);
  });

  it('claims a pasted or dropped image for onFiles, but leaves pasted text alone', () => {
    const onFiles = vi.fn();
    const { box, view } = setup({ onFiles });
    expect(fireEvent.paste(box, { clipboardData: { files: [], items: [], types: ['text/plain'] } })).toBe(true);
    expect(onFiles).not.toHaveBeenCalled();
    expect(fireEvent.paste(box, { clipboardData: { files: [png], items: [], types: ['Files'] } })).toBe(false);
    expect(onFiles).toHaveBeenCalledWith([png]);
    fireEvent.drop(view.container.firstElementChild!, { dataTransfer: { files: [png], items: [], types: ['Files'] } });
    expect(onFiles).toHaveBeenCalledTimes(2);
  });

  it('calls the history callbacks for arrow keys and renders the toolbar slots', () => {
    const onHistoryUp = vi.fn();
    const { box } = setup({ onHistoryUp, leading: <span>lead</span>, trailing: <span>trail</span> });
    fireEvent.keyDown(box, { key: 'ArrowUp' });
    expect(onHistoryUp).toHaveBeenCalledTimes(1);
    expect(screen.getByText('lead')).toBeTruthy();
    expect(screen.getByText('trail')).toBeTruthy();
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLDivElement | null = null;
    setup({ className: 'mine', id: 'composer', ref: (el) => { node = el; } });
    expect(node).not.toBeNull();
    expect(node!.id).toBe('composer');
    expect(node!.classList).toContain('abmex-PromptComposer');
    expect(node!.classList).toContain('mine');
    expect(node!.getAttribute('data-slot')).toBe('prompt-composer');
  });
});
