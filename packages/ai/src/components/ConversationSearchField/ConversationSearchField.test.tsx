// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ConversationSearchField } from './index';

afterEach(cleanup);

describe('ConversationSearchField (on ui-v2 SearchField)', () => {
  it('is a search box named by label, with the default placeholder', () => {
    render(<ConversationSearchField value="" onChange={() => {}} />);
    const box = screen.getByRole('searchbox', { name: 'Search conversations' }) as HTMLInputElement;
    expect(box.placeholder).toBe('Search conversations…');
    cleanup();
    render(<ConversationSearchField value="" onChange={() => {}} label="Filter" placeholder="Filter by title…" />);
    expect((screen.getByRole('searchbox', { name: 'Filter' }) as HTMLInputElement).placeholder).toBe('Filter by title…');
  });

  it('typing reports the new text; the clear button and Escape report an empty string', () => {
    const onChange = vi.fn();
    render(<ConversationSearchField value="notes" onChange={onChange} />);
    const box = screen.getByRole('searchbox');
    fireEvent.change(box, { target: { value: 'notes 2' } });
    expect(onChange).toHaveBeenLastCalledWith('notes 2');
    fireEvent.click(screen.getByRole('button'));
    expect(onChange).toHaveBeenLastCalledWith('');
    onChange.mockClear();
    fireEvent.keyDown(box, { key: 'Escape' });
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLDivElement | null = null;
    const { container } = render(<ConversationSearchField value="" onChange={() => {}} className="mine" data-test="search" ref={(el) => { node = el; }} />);
    expect(node).toBe(container.firstElementChild);
    expect(node!.getAttribute('data-test')).toBe('search');
    expect(node!.classList).toContain('abmex-ConversationSearchField');
    expect(node!.classList).toContain('mine');
  });
});
