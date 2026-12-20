// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ChatColumnLayoutContainer } from './index';

afterEach(cleanup);

describe('ChatColumnLayoutContainer (on ui-v2 LayoutContainer)', () => {
  it('marks the chat-column region, contains its content and defaults to a block', () => {
    render(<ChatColumnLayoutContainer data-testid="r">Content</ChatColumnLayoutContainer>);
    const node = screen.getByTestId('r');
    expect(node.getAttribute('data-layout-region')).toBe('chat-column');
    expect(node.getAttribute('data-layout-container')).toBe('true');
    expect(node.getAttribute('data-slot')).toBe('chat-column-layout-container');
    expect(node.style.contain).toBe('inline-size layout paint');
    expect(node.classList).toContain('abmex-ChatColumnLayoutContainer');
    expect(node.classList).toContain('block');
    expect(node.textContent).toBe('Content');
  });

  it('takes the LayoutContainer layout props and a contain override', () => {
    render(<ChatColumnLayoutContainer data-testid="r" display="flex" direction="row" gap="lg" contain="none">x</ChatColumnLayoutContainer>);
    const node = screen.getByTestId('r');
    expect(node.classList).toContain('flex');
    expect(node.classList).toContain('flex-row');
    expect(node.classList).toContain('gap-6');
    expect(node.style.contain).toBe('none');
  });

  it('passes className, style, DOM attributes and ref to the root', () => {
    let node: HTMLElement | null = null;
    render(<ChatColumnLayoutContainer data-testid="r" className="mine" id="x" style={{ color: 'red' }} ref={(el) => { node = el; }}>x</ChatColumnLayoutContainer>);
    expect(node).toBe(screen.getByTestId('r'));
    expect(node!.id).toBe('x');
    expect(node!.classList).toContain('mine');
    expect(node!.style.color).toBe('red');
  });
});
