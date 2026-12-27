// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, renderHook, screen } from '@testing-library/react';
import { AdapterProvider, useRuntimeAdapters, useRuntimeAdaptersOptional, type RuntimeAdapters } from './index';

afterEach(cleanup);

const webContext: NonNullable<RuntimeAdapters['webContext']> = {
  getActivePageContent: async () => null,
  getActivePageHash: async () => null,
};

describe('AdapterProvider', () => {
  it('delivers the adapter bag to descendants and renders no element of its own', () => {
    const value: RuntimeAdapters = { webContext };
    const { container } = render(
      <AdapterProvider value={value}>
        <p>child</p>
      </AdapterProvider>,
    );
    expect(container.children).toHaveLength(1);
    expect(screen.getByText('child')).toBeTruthy();
    const { result } = renderHook(() => useRuntimeAdapters(), { wrapper: ({ children }) => <AdapterProvider value={value}>{children}</AdapterProvider> });
    expect(result.current).toBe(value);
  });

  it('outside a provider: the optional reader returns null, the strict reader throws', () => {
    expect(renderHook(() => useRuntimeAdaptersOptional()).result.current).toBeNull();
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useRuntimeAdapters())).toThrow(/outside <AdapterProvider>/);
    spy.mockRestore();
  });

  it('an empty bag is a provider with nothing supplied, not a missing provider', () => {
    const { result } = renderHook(() => useRuntimeAdaptersOptional(), { wrapper: ({ children }) => <AdapterProvider value={{}}>{children}</AdapterProvider> });
    expect(result.current).toEqual({});
  });
});
