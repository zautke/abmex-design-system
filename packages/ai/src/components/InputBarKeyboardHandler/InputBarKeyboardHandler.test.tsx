// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { InputBarKeyboardHandler, type InputBarKeyboardHandlerProps } from './index';

afterEach(cleanup);

function setup(props: Partial<Omit<InputBarKeyboardHandlerProps, 'children'>> = {}) {
  const calls = {
    onSubmit: vi.fn(),
    onHistoryUp: vi.fn(),
    onHistoryDown: vi.fn(),
    onCancelHistoryNavigation: vi.fn(),
    onShiftEnter: vi.fn(),
    onEscape: vi.fn(),
  };
  render(
    <InputBarKeyboardHandler streaming={false} disabled={false} {...calls} {...props}>
      {({ onKeyDown }) => <textarea aria-label="input" onKeyDown={onKeyDown} />}
    </InputBarKeyboardHandler>,
  );
  return { calls, box: screen.getByLabelText('input') };
}

describe('InputBarKeyboardHandler', () => {
  it('renders only its child (no wrapper element)', () => {
    const { box } = setup();
    expect(box.parentElement?.tagName).toBe('DIV');
    expect(box.parentElement?.children).toHaveLength(1);
  });

  it('Enter submits and is consumed; Shift+Enter is left to insert a newline', () => {
    const { calls, box } = setup();
    expect(fireEvent.keyDown(box, { key: 'Enter' })).toBe(false);
    expect(calls.onSubmit).toHaveBeenCalledTimes(1);
    expect(fireEvent.keyDown(box, { key: 'Enter', shiftKey: true })).toBe(true);
    expect(calls.onSubmit).toHaveBeenCalledTimes(1);
    expect(calls.onShiftEnter).toHaveBeenCalledTimes(1);
  });

  it('shiftEnterToSend swaps the two bindings; Ctrl+Enter submits in both modes', () => {
    const { calls, box } = setup({ shiftEnterToSend: true });
    expect(fireEvent.keyDown(box, { key: 'Enter' })).toBe(true);
    expect(calls.onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(box, { key: 'Enter', shiftKey: true });
    expect(calls.onSubmit).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(box, { key: 'Enter', ctrlKey: true });
    expect(calls.onSubmit).toHaveBeenCalledTimes(2);
  });

  it('arrows recall history and Escape cancels it; streaming or disabled mutes all four', () => {
    const { calls, box } = setup();
    fireEvent.keyDown(box, { key: 'ArrowUp' });
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    fireEvent.keyDown(box, { key: 'Escape' });
    expect(calls.onHistoryUp).toHaveBeenCalledTimes(1);
    expect(calls.onHistoryDown).toHaveBeenCalledTimes(1);
    expect(calls.onCancelHistoryNavigation).toHaveBeenCalledTimes(1);
    expect(calls.onEscape).toHaveBeenCalledTimes(1);
    cleanup();
    const muted = setup({ streaming: true });
    for (const key of ['Enter', 'ArrowUp', 'ArrowDown', 'Escape']) fireEvent.keyDown(muted.box, { key });
    expect(muted.calls.onSubmit).not.toHaveBeenCalled();
    expect(muted.calls.onHistoryUp).not.toHaveBeenCalled();
    expect(muted.calls.onHistoryDown).not.toHaveBeenCalled();
    expect(muted.calls.onCancelHistoryNavigation).not.toHaveBeenCalled();
  });
});
