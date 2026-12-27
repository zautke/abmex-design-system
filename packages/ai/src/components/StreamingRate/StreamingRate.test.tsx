// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { StreamingRate } from './index';

afterEach(cleanup);

describe('StreamingRate (on ui-v2 StatusDot)', () => {
  it('formats the value to one decimal and shows the unit, with no dot when final', () => {
    const { container } = render(<StreamingRate value={42.37} unit="tok/s" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.textContent).toBe('42.4tok/s');
    expect(root.classList).toContain('abmex-StreamingRate');
    expect(root.getAttribute('data-slot')).toBe('streaming-rate');
    expect(root.querySelector('.abmex-StatusDot')).toBeNull();
  });

  it('live adds the pulsing dot; zero renders 0.0', () => {
    const { container, rerender } = render(<StreamingRate value={8.5} unit="words/s" live />);
    expect(container.querySelector('.abmex-StatusDot')).not.toBeNull();
    expect(container.firstElementChild?.getAttribute('data-live')).toBe('true');
    rerender(<StreamingRate value={0} unit="tok/s" />);
    expect(container.textContent).toBe('0.0tok/s');
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLDivElement | null = null;
    const { container } = render(<StreamingRate value={1} unit="t/s" className="mine" id="rate" ref={(el) => { node = el; }} />);
    expect(node).toBe(container.firstElementChild);
    expect(node!.id).toBe('rate');
    expect(node!.classList).toContain('mine');
  });
});
