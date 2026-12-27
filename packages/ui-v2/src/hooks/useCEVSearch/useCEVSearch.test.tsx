// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCEVSearch, type CEVSearchClient, type CEVSearchRequest, type CEVSearchResponse, type UseCEVSearchOptions } from './index';

afterEach(() => vi.useRealTimers());

const response = (request: CEVSearchRequest, ids: string[] = [request.query]): CEVSearchResponse => ({
  hits: ids.map((id) => ({ id, title: id, snippet: { text: id }, score: 1, scoreKind: 'ts_rank', scoreMax: null })),
  requestedMode: request.mode,
  mode: request.mode,
  tookMs: 1,
});

/** A client whose requests are answered by hand, in any order. */
function deferredClient() {
  const calls: { request: CEVSearchRequest; signal: AbortSignal | undefined; resolve: (value: CEVSearchResponse) => void; reject: (error: unknown) => void }[] = [];
  const client: CEVSearchClient = {
    search: (request, options) => new Promise((resolve, reject) => calls.push({ request, signal: options?.signal, resolve, reject })),
  };
  return { client, calls };
}

const setup = (options: Partial<UseCEVSearchOptions> & { client?: CEVSearchClient }) =>
  renderHook((props: Partial<UseCEVSearchOptions>) => useCEVSearch({ mode: 'hybrid', debounce: 0, ...options, ...props }), { initialProps: {} });

describe('useCEVSearch', () => {
  it('is idle with nothing typed and sends nothing', () => {
    const { client, calls } = deferredClient();
    const { result } = setup({ client });
    expect(result.current).toMatchObject({ state: 'idle', query: '', inputValue: '', data: undefined, isStale: false });
    expect(calls).toHaveLength(0);
  });

  it('pending until the debounce elapses, then loading, then done; the query is trimmed', async () => {
    vi.useFakeTimers();
    const { client, calls } = deferredClient();
    const onQueryChange = vi.fn();
    const { result } = setup({ client, debounce: 200, onQueryChange, limit: 5, filters: { space: 3 } });
    act(() => result.current.setInputValue('  beta '));
    expect(result.current).toMatchObject({ state: 'pending', inputValue: '  beta ', query: '' });
    expect(calls).toHaveLength(0);
    act(() => { vi.advanceTimersByTime(200); });
    expect(result.current).toMatchObject({ state: 'loading', query: 'beta' });
    expect(onQueryChange).toHaveBeenCalledWith('beta');
    expect(calls[0]!.request).toEqual({ query: 'beta', mode: 'hybrid', limit: 5, filters: { space: 3 } });
    await act(async () => calls[0]!.resolve(response(calls[0]!.request)));
    expect(result.current).toMatchObject({ state: 'done', isStale: false });
    expect(result.current.data!.hits[0]!.id).toBe('beta');
  });

  it('keeps the previous hits, flagged stale, while the next query loads, and aborts the superseded request', async () => {
    const { client, calls } = deferredClient();
    const { result } = setup({ client });
    act(() => result.current.setInputValue('a'));
    await waitFor(() => expect(calls).toHaveLength(1));
    await act(async () => calls[0]!.resolve(response(calls[0]!.request)));
    act(() => result.current.setInputValue('ab'));
    await waitFor(() => expect(calls).toHaveLength(2));
    expect(result.current).toMatchObject({ state: 'loading', isStale: true });
    expect(result.current.data!.hits[0]!.id).toBe('a');
    act(() => result.current.setInputValue('abc'));
    await waitFor(() => expect(calls).toHaveLength(3));
    expect(calls[1]!.signal!.aborted).toBe(true);
    // The superseded request answering late changes nothing.
    await act(async () => calls[1]!.resolve(response(calls[1]!.request)));
    expect(result.current.data!.hits[0]!.id).toBe('a');
    await act(async () => calls[2]!.resolve(response(calls[2]!.request)));
    expect(result.current).toMatchObject({ state: 'done', isStale: false });
    expect(result.current.data!.hits[0]!.id).toBe('abc');
  });

  it('negative: an error shows no hits from an earlier query; retry sends the query again', async () => {
    const { client, calls } = deferredClient();
    const onSettled = vi.fn();
    const { result } = setup({ client, onSettled });
    act(() => result.current.setInputValue('a'));
    await waitFor(() => expect(calls).toHaveLength(1));
    await act(async () => calls[0]!.resolve(response(calls[0]!.request)));
    act(() => result.current.setInputValue('ab'));
    await waitFor(() => expect(calls).toHaveLength(2));
    const failure = new Error('HTTP 503');
    await act(async () => calls[1]!.reject(failure));
    expect(result.current).toMatchObject({ state: 'error', data: undefined, error: failure, isStale: false });
    expect(onSettled).toHaveBeenLastCalledWith({ request: { query: 'ab', mode: 'hybrid', limit: 20 }, error: failure });
    act(() => result.current.retry());
    await waitFor(() => expect(calls).toHaveLength(3));
    expect(result.current.state).toBe('loading');
    await act(async () => calls[2]!.resolve(response(calls[2]!.request)));
    expect(result.current.data!.hits[0]!.id).toBe('ab');
  });

  it('clearing the field empties the result at once', async () => {
    const { client, calls } = deferredClient();
    const { result } = setup({ client });
    act(() => result.current.setInputValue('a'));
    await waitFor(() => expect(calls).toHaveLength(1));
    await act(async () => calls[0]!.resolve(response(calls[0]!.request)));
    act(() => result.current.setInputValue(''));
    expect(result.current).toMatchObject({ state: 'idle', data: undefined });
  });

  it('a mode change sends the same query again', async () => {
    const { client, calls } = deferredClient();
    const { result, rerender } = setup({ client });
    act(() => result.current.setInputValue('a'));
    await waitFor(() => expect(calls).toHaveLength(1));
    rerender({ mode: 'fulltext' });
    await waitFor(() => expect(calls).toHaveLength(2));
    expect(calls[1]!.request.mode).toBe('fulltext');
  });

  it('disabled: idle, no request; enabling sends the typed query', async () => {
    const { client, calls } = deferredClient();
    const { result, rerender } = setup({ client, enabled: false, defaultInputValue: 'a' });
    expect(result.current).toMatchObject({ state: 'idle', query: 'a' });
    expect(calls).toHaveLength(0);
    rerender({ enabled: true });
    await waitFor(() => expect(calls).toHaveLength(1));
  });

  it('negative: disabled then enabled with the same query sends it again and reports loading, not the old answer (Codex P2)', async () => {
    const { client, calls } = deferredClient();
    const { result, rerender } = setup({ client, defaultInputValue: 'a' });
    await waitFor(() => expect(calls).toHaveLength(1));
    await act(async () => calls[0]!.resolve(response(calls[0]!.request, ['old'])));
    expect(result.current.state).toBe('done');
    rerender({ enabled: false });
    expect(result.current).toMatchObject({ state: 'idle', data: undefined });
    rerender({ enabled: true });
    await waitFor(() => expect(calls).toHaveLength(2));
    expect(result.current).toMatchObject({ state: 'loading', data: undefined, isStale: false });
    await act(async () => calls[1]!.resolve(response(calls[1]!.request, ['new'])));
    expect(result.current.data!.hits[0]!.id).toBe('new');
  });

  it('controlled input: reports changes and follows the prop', () => {
    const onInputChange = vi.fn();
    const { result, rerender } = setup({ inputValue: 'x', onInputChange });
    act(() => result.current.setInputValue('xy'));
    expect(onInputChange).toHaveBeenCalledWith('xy');
    expect(result.current.inputValue).toBe('x');
    rerender({ inputValue: 'xy' });
    expect(result.current.inputValue).toBe('xy');
  });

  it('without a client it manages the input and the query only', async () => {
    const { result } = setup({});
    act(() => result.current.setInputValue('a'));
    await waitFor(() => expect(result.current.query).toBe('a'));
    expect(result.current).toMatchObject({ state: 'idle', data: undefined });
  });

  it('negative: a client created anew on every render sends one request per query, not one per render', async () => {
    const search = vi.fn(async (request: CEVSearchRequest) => response(request));
    const { result, rerender } = renderHook(() => useCEVSearch({ client: { search }, mode: 'hybrid', debounce: 0, defaultInputValue: 'a' }));
    await waitFor(() => expect(result.current.state).toBe('done'));
    rerender();
    rerender();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(search).toHaveBeenCalledTimes(1);
  });

  it('reports a pre-filled query once at mount; an empty field reports nothing', async () => {
    const onQueryChange = vi.fn();
    const { client } = deferredClient();
    const { rerender } = setup({ client, defaultInputValue: ' foo ', onQueryChange });
    rerender({ limit: 5 });
    expect(onQueryChange.mock.calls).toEqual([['foo']]);
    const none = vi.fn();
    setup({ client, onQueryChange: none });
    expect(none).not.toHaveBeenCalled();
  });

  it('negative: text in IME composition is not sent until it is committed', async () => {
    const { client, calls } = deferredClient();
    const { result } = setup({ client });
    act(() => result.current.compositionProps.onCompositionStart());
    act(() => result.current.setInputValue('に'));
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(calls).toHaveLength(0);
    act(() => { result.current.setInputValue('日本'); result.current.compositionProps.onCompositionEnd(); });
    await waitFor(() => expect(calls.map((call) => call.request.query)).toEqual(['日本']));
  });

  it('flush sends the input at once, and once', async () => {
    const { client, calls } = deferredClient();
    const onQueryChange = vi.fn();
    const { result } = setup({ client, debounce: 60_000, onQueryChange });
    act(() => result.current.setInputValue('a'));
    act(() => result.current.flush());
    act(() => result.current.flush());
    expect(calls).toHaveLength(1);
    expect(onQueryChange.mock.calls).toEqual([['a']]);
  });

  it('loadMore: the rows survive loading and repeated failures; a new query starts at one page', async () => {
    const { client, calls } = deferredClient();
    const { result } = setup({ client, defaultInputValue: 'a', limit: 2, maxLimit: 10 });
    await act(async () => calls[0]!.resolve({ ...response(calls[0]!.request, ['1', '2']), hasMore: true }));
    expect(result.current).toMatchObject({ canLoadMore: true, isLoadingMore: false });
    act(() => result.current.loadMore());
    expect(result.current).toMatchObject({ state: 'loading', isLoadingMore: true, isStale: false });
    for (const attempt of [1, 2]) {
      await act(async () => calls[attempt]!.reject(new Error('down')));
      expect(result.current.state).toBe('error');
      expect(result.current.data!.hits).toHaveLength(2);
      act(() => result.current.retry());
    }
    await act(async () => calls[3]!.resolve(response(calls[3]!.request, ['1', '2', '3'])));
    // The backend does not say: a request it did not fill is the end.
    expect(result.current).toMatchObject({ state: 'done', canLoadMore: false });
    act(() => result.current.setInputValue('b'));
    await waitFor(() => expect(calls).toHaveLength(5));
    expect(calls.map((call) => call.request.limit)).toEqual([2, 4, 4, 4, 2]);
  });

  it('pages are forgotten when the query changes or the field is cleared, also on the way back', async () => {
    const { client, calls } = deferredClient();
    const { result } = setup({ client, defaultInputValue: 'a', limit: 2, maxLimit: 10 });
    await act(async () => calls[0]!.resolve({ ...response(calls[0]!.request, ['1', '2']), hasMore: true }));
    act(() => result.current.loadMore());
    act(() => result.current.setInputValue(''));
    await waitFor(() => expect(result.current.query).toBe(''));
    act(() => result.current.setInputValue('a'));
    await waitFor(() => expect(calls).toHaveLength(3));
    expect(calls.map((call) => call.request.limit)).toEqual([2, 4, 2]);
  });

  it('negative: a field disabled in mid-composition searches again once enabled', async () => {
    const { client, calls } = deferredClient();
    const { result, rerender } = setup({ client });
    act(() => result.current.compositionProps.onCompositionStart());
    rerender({ enabled: false });
    rerender({ enabled: true });
    act(() => result.current.setInputValue('abc'));
    await waitFor(() => expect(calls).toHaveLength(1));
  });
});
