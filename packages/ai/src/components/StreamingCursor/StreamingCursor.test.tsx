// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { StreamingCursor } from './index';

afterEach(cleanup);

describe('StreamingCursor', () => {
  it('renders a block caret hidden from assistive technology', () => {
    const { container } = render(<StreamingCursor />);
    const node = container.firstElementChild!;
    expect(node.textContent).toBe('▋');
    expect(node.getAttribute('aria-hidden')).toBe('true');
    expect(node.classList[0]).toBe('abmex-StreamingCursor');
    expect(node.getAttribute('data-slot')).toBe('streaming-cursor');
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLSpanElement | null = null;
    const { container } = render(<StreamingCursor className="mine" id="cur" ref={(el) => { node = el; }} />);
    expect(node).toBe(container.firstElementChild);
    expect(node!.id).toBe('cur');
    expect(node!.classList).toContain('mine');
  });
});
