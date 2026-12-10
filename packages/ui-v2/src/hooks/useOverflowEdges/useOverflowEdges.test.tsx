// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useOverflowEdges, type OverflowAxis } from './index';

afterEach(cleanup);

const observers: { callback: () => void; disconnect: ReturnType<typeof vi.fn> }[] = [];
vi.stubGlobal('ResizeObserver', class {
  disconnect = vi.fn();
  constructor(public callback: () => void) { observers.push(this); }
  observe() {}
});

function Strip({ axis }: { axis?: OverflowAxis }) {
  const { ref, edges } = useOverflowEdges(axis);
  return <div ref={ref} data-testid="strip"><output>{`${edges.start} ${edges.end}`}</output></div>;
}

/** Gives the element scroll geometry along one axis (jsdom does no layout). */
function geometry(el: HTMLElement, axis: OverflowAxis, pos: number, view: number, total: number) {
  const [p, v, t] = axis === 'x' ? ['scrollLeft', 'clientWidth', 'scrollWidth'] : ['scrollTop', 'clientHeight', 'scrollHeight'];
  for (const [key, value] of [[p, pos], [v, view], [t, total]] as const) Object.defineProperty(el, key, { value, configurable: true });
}

describe('useOverflowEdges (v1 behaviour on ui-v2)', () => {
  it('reports and writes the clipped edges on the x axis as the container scrolls', () => {
    render(<Strip />);
    const strip = screen.getByTestId('strip');
    expect(strip.dataset).toMatchObject({ overflowStart: 'false', overflowEnd: 'false' });
    geometry(strip, 'x', 0, 100, 300);
    fireEvent.scroll(strip);
    expect(strip.dataset).toMatchObject({ overflowStart: 'false', overflowEnd: 'true' });
    expect(screen.getByRole('status').textContent).toBe('false true');
    geometry(strip, 'x', 100, 100, 300);
    fireEvent.scroll(strip);
    expect(screen.getByRole('status').textContent).toBe('true true');
    geometry(strip, 'x', 200, 100, 300);
    fireEvent.scroll(strip);
    expect(strip.dataset).toMatchObject({ overflowStart: 'true', overflowEnd: 'false' });
  });

  it('uses top and bottom on the y axis, and re-measures on resize', () => {
    render(<Strip axis="y" />);
    const strip = screen.getByTestId('strip');
    geometry(strip, 'y', 0, 100, 300);
    act(() => observers.at(-1)!.callback());
    expect(strip.dataset).toMatchObject({ overflowTop: 'false', overflowBottom: 'true' });
    expect(strip.dataset.overflowStart).toBeUndefined();
  });

  it('measures right-to-left scrolling, where scrollLeft is negative', () => {
    render(<Strip />);
    const strip = screen.getByTestId('strip');
    geometry(strip, 'x', -200, 100, 300);
    fireEvent.scroll(strip);
    expect(strip.dataset).toMatchObject({ overflowStart: 'true', overflowEnd: 'false' });
  });

  it('stops listening when the element unmounts', () => {
    const { unmount } = render(<Strip />);
    const observer = observers.at(-1)!;
    unmount();
    expect(observer.disconnect).toHaveBeenCalled();
  });
});
