// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { mergePromptHistory, useInputBarController } from './index';

const KEY = 'test.history';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

function typeAndSubmit(hook: { result: { current: ReturnType<typeof useInputBarController> } }, text: string) {
  act(() => hook.result.current.setInputValue(text));
  act(() => hook.result.current.submit());
}

describe('useInputBarController', () => {
  it('submit sends the trimmed text, clears the input, records history in storage; blank is ignored', () => {
    const onSend = vi.fn();
    const hook = renderHook(() => useInputBarController({ onSend, promptHistoryStorageKey: KEY }));
    act(() => hook.result.current.setInputValue('   '));
    act(() => hook.result.current.submit());
    expect(onSend).not.toHaveBeenCalled();
    typeAndSubmit(hook, '  hello  ');
    expect(onSend).toHaveBeenCalledWith('hello');
    expect(hook.result.current.inputValue).toBe('');
    expect(hook.result.current.promptHistory).toEqual(['hello']);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(['hello']);
    act(() => hook.result.current.submit({ allowEmpty: true }));
    expect(onSend).toHaveBeenLastCalledWith('');
    expect(hook.result.current.promptHistory).toEqual(['hello']);
  });

  it('history navigation walks back and forth and restores the draft; cancel restores it too', () => {
    localStorage.setItem(KEY, JSON.stringify(['one', 'two']));
    const hook = renderHook(() => useInputBarController({ onSend: vi.fn(), promptHistoryStorageKey: KEY }));
    act(() => hook.result.current.setInputValue('draft'));
    act(() => hook.result.current.navigateHistoryUp());
    expect([hook.result.current.inputValue, hook.result.current.navigationIndex]).toEqual(['two', 1]);
    act(() => hook.result.current.navigateHistoryUp());
    expect(hook.result.current.inputValue).toBe('one');
    act(() => hook.result.current.navigateHistoryDown());
    act(() => hook.result.current.navigateHistoryDown());
    expect([hook.result.current.inputValue, hook.result.current.navigationIndex]).toEqual(['draft', null]);
    act(() => hook.result.current.navigateHistoryUp());
    act(() => hook.result.current.cancelHistoryNavigation());
    expect(hook.result.current.inputValue).toBe('draft');
  });

  it('placeholder follows shiftEnterToSend', () => {
    const hook = renderHook((p: { s: boolean }) => useInputBarController({ onSend: vi.fn(), shiftEnterToSend: p.s, promptHistoryStorageKey: KEY }), { initialProps: { s: false } });
    expect(hook.result.current.placeholder).toBe('Ask anything… (⏎ to send, ⇧+⏎ for newline)');
    hook.rerender({ s: true });
    expect(hook.result.current.placeholder).toBe('Ask anything… (⇧+⏎ to send)');
  });

  it('onStoragePersist owns the write: committed value is adopted; a rejection sets historyNotSaved and the entry is retried', async () => {
    const persist = vi.fn<(key: string, serialized: string) => Promise<string>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockImplementation(async (_key, serialized) => serialized);
    const hook = renderHook(() => useInputBarController({ onSend: vi.fn(), promptHistoryStorageKey: KEY, onStoragePersist: persist }));
    typeAndSubmit(hook, 'first');
    await waitFor(() => expect(hook.result.current.historyNotSaved).toBe(true));
    expect(hook.result.current.promptHistory).toEqual([]);
    expect(localStorage.getItem(KEY)).toBeNull();
    typeAndSubmit(hook, 'second');
    await waitFor(() => expect(hook.result.current.historyNotSaved).toBe(false));
    expect(hook.result.current.promptHistory).toEqual(['first', 'second']);
  });

  it('historyEnabled=false sends but records nothing until it turns true', () => {
    const onSend = vi.fn();
    const hook = renderHook((p: { on: boolean }) => useInputBarController({ onSend, historyEnabled: p.on, promptHistoryStorageKey: KEY }), { initialProps: { on: false } });
    typeAndSubmit(hook, 'kept');
    expect(onSend).toHaveBeenCalledWith('kept');
    expect(hook.result.current.promptHistory).toEqual([]);
    hook.rerender({ on: true });
    expect(hook.result.current.promptHistory).toEqual(['kept']);
  });

  it('mergePromptHistory keeps current entries first and adds the missing ones from the proposal', () => {
    expect(mergePromptHistory(JSON.stringify(['a', 'b']), JSON.stringify(['b', 'c']))).toBe('["a","b","c"]');
    expect(mergePromptHistory(null, 'not json')).toBe('[]');
  });
});
