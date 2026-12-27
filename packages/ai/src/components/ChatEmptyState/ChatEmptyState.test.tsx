// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ChatEmptyState } from './index';

afterEach(cleanup);

describe('ChatEmptyState', () => {
  it('shows the default prompt, or the consumer content', () => {
    const { rerender, container } = render(<ChatEmptyState />);
    expect(screen.getByText('Send a message to start chatting.')).toBeTruthy();
    expect(container.firstElementChild!.classList[0]).toBe('abmex-ChatEmptyState');
    rerender(<ChatEmptyState><strong>No messages yet</strong></ChatEmptyState>);
    expect(screen.getByText('No messages yet').tagName).toBe('STRONG');
    expect(screen.queryByText('Send a message to start chatting.')).toBeNull();
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLDivElement | null = null;
    const { container } = render(<ChatEmptyState className="mine" id="empty" ref={(el) => { node = el; }} />);
    expect(node).toBe(container.firstElementChild);
    expect(node!.id).toBe('empty');
    expect(node!.classList).toContain('mine');
    expect(node!.getAttribute('data-slot')).toBe('chat-empty-state');
  });
});
