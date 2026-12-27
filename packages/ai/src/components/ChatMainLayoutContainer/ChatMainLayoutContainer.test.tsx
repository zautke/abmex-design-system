// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ChatMainLayoutContainer } from './index';

afterEach(cleanup);

describe('ChatMainLayoutContainer (on ui-v2 LayoutContainer)', () => {
  it('marks the chat-main region, contains its content and defaults to a block', () => {
    render(<ChatMainLayoutContainer data-testid="r">Content</ChatMainLayoutContainer>);
    const node = screen.getByTestId('r');
    expect(node.getAttribute('data-layout-region')).toBe('chat-main');
    expect(node.getAttribute('data-layout-container')).toBe('true');
    expect(node.getAttribute('data-slot')).toBe('chat-main-layout-container');
    expect(node.style.contain).toBe('inline-size layout paint');
    expect(node.classList).toContain('abmex-ChatMainLayoutContainer');
    expect(node.classList).toContain('block');
    expect(node.textContent).toBe('Content');
  });

  it('takes the LayoutContainer layout props and a contain override', () => {
    render(<ChatMainLayoutContainer data-testid="r" display="flex" direction="row" gap="lg" contain="none">x</ChatMainLayoutContainer>);
    const node = screen.getByTestId('r');
    expect(node.classList).toContain('flex');
    expect(node.classList).toContain('flex-row');
    expect(node.classList).toContain('gap-6');
    expect(node.style.contain).toBe('none');
  });

  it('passes className, style, DOM attributes and ref to the root', () => {
    let node: HTMLElement | null = null;
    render(<ChatMainLayoutContainer data-testid="r" className="mine" id="x" style={{ color: 'red' }} ref={(el) => { node = el; }}>x</ChatMainLayoutContainer>);
    expect(node).toBe(screen.getByTestId('r'));
    expect(node!.id).toBe('x');
    expect(node!.classList).toContain('mine');
    expect(node!.style.color).toBe('red');
  });
});
