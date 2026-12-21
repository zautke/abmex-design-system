// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ConversationEmptyState } from './index';

afterEach(cleanup);

describe('ConversationEmptyState (on ui-v2 Text)', () => {
  it('says there are no conversations yet, or no matches when filtered', () => {
    const { rerender } = render(<ConversationEmptyState />);
    const line = screen.getByText('No conversations yet.');
    expect(line.tagName).toBe('P');
    expect(line.classList).toContain('abmex-ConversationEmptyState');
    expect(line.getAttribute('data-slot')).toBe('conversation-empty-state');
    rerender(<ConversationEmptyState filtered />);
    expect(screen.getByText('No matches found.')).toBeTruthy();
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLElement | null = null;
    render(<ConversationEmptyState className="mine" id="empty" ref={(el) => { node = el; }} />);
    expect(node).toBe(screen.getByText('No conversations yet.'));
    expect(node!.id).toBe('empty');
    expect(node!.classList).toContain('mine');
  });
});
