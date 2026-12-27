// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { useStreamingRate } from './index';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const text = 'x'.repeat(80); // 20 estimated tokens

describe('useStreamingRate', () => {
  it('has no reading before anything streamed', () => {
    const { result } = renderHook(() => useStreamingRate({ content: '', streaming: true }));
    act(() => { vi.advanceTimersByTime(2000); });
    expect(result.current).toBeNull();
  });

  it('samples a live rate while streaming (20 tokens in 2 s = 10 t/s)', () => {
    const { result } = renderHook(() => useStreamingRate({ content: text, streaming: true }));
    act(() => { vi.advanceTimersByTime(2000); });
    expect(result.current?.live).toBe(true);
    expect(result.current?.unit).toBe('t/s');
    expect(result.current?.value).toBeGreaterThan(9);
    expect(result.current?.value).toBeLessThan(11);
  });

  it('settles on provider-reported usage once streaming ends', () => {
    const { result, rerender } = renderHook((p: { streaming: boolean }) =>
      useStreamingRate({ content: text, streaming: p.streaming, usage: { outputTokens: 30, generationDurationNs: 2_000_000_000 } }), { initialProps: { streaming: true } });
    act(() => { vi.advanceTimersByTime(1000); });
    rerender({ streaming: false });
    expect(result.current).toEqual({ value: 15, unit: 't/s', live: false });
  });

  it('quotes a slow rate per minute', () => {
    const { result, rerender } = renderHook((p: { streaming: boolean }) =>
      useStreamingRate({ content: text, streaming: p.streaming, usage: { outputTokens: 1, generationDurationNs: 4_000_000_000 } }), { initialProps: { streaming: true } });
    rerender({ streaming: false });
    expect(result.current).toEqual({ value: 15, unit: 't/m', live: false });
  });
});
