// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ConversationsDrawer, type ConversationsDrawerProps } from './index';

afterEach(cleanup);

const sample = [
  { id: 'c1', title: 'Weekly status draft' },
  { id: 'c2', title: 'Planning the example project' },
];

function setup(props: Partial<ConversationsDrawerProps> = {}) {
  const calls = {
    onClose: vi.fn(),
    setSearchQuery: vi.fn(),
    onSelect: vi.fn(),
    onNewChat: vi.fn(),
    onDeleteChat: vi.fn(),
    onRenameChat: vi.fn(),
  };
  const view = render(
    <ConversationsDrawer isOpen conversations={sample} searchQuery="" activeId="c2" {...calls} {...props} />,
  );
  return { calls, view };
}

describe('ConversationsDrawer (bespoke panel on ui-v2 parts)', () => {
  it('open: a named dialog listing the conversations, the active one marked current', () => {
    setup();
    const dialog = screen.getByRole('dialog', { name: 'Conversations' });
    expect(dialog.classList).toContain('abmex-ConversationsDrawer');
    expect(dialog.hasAttribute('inert')).toBe(false);
    expect(screen.getByRole('button', { name: 'Planning the example project' }).getAttribute('aria-current')).toBe('true');
    expect(screen.getByRole('button', { name: 'Weekly status draft' }).getAttribute('aria-current')).toBeNull();
  });

  it('closed: the panel stays mounted but hidden and inert', () => {
    setup({ isOpen: false });
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog.getAttribute('aria-hidden')).toBe('true');
    expect(dialog.hasAttribute('inert')).toBe(true);
  });

  it('Escape, the close button and the backdrop each close it', () => {
    const { calls, view } = setup();
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close conversations' }));
    fireEvent.click(view.container.querySelector('[aria-hidden="true"].bg-backdrop')!);
    expect(calls.onClose).toHaveBeenCalledTimes(3);
  });

  it('selecting a row and New Chat close the drawer, unless closeOnSelect is false', () => {
    const { calls } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Weekly status draft' }));
    expect(calls.onSelect).toHaveBeenCalledWith('c1');
    fireEvent.click(screen.getByRole('button', { name: 'New Chat' }));
    expect(calls.onNewChat).toHaveBeenCalledTimes(1);
    expect(calls.onClose).toHaveBeenCalledTimes(2);
    cleanup();
    const stay = setup({ closeOnSelect: false });
    fireEvent.click(screen.getByRole('button', { name: 'New Chat' }));
    expect(stay.calls.onNewChat).toHaveBeenCalledTimes(1);
    expect(stay.calls.onClose).not.toHaveBeenCalled();
  });

  it('typing in the search box reports the query', () => {
    const { calls } = setup();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search conversations' }), { target: { value: 'plan' } });
    expect(calls.setSearchQuery).toHaveBeenCalledWith('plan');
  });

  it('shows the empty state, and the filtered one while a query is set', () => {
    const { view } = setup({ conversations: [] });
    expect(screen.getByText('No conversations yet.')).toBeTruthy();
    view.rerender(
      <ConversationsDrawer isOpen conversations={[]} searchQuery="zzz" activeId={null} onClose={() => {}} setSearchQuery={() => {}} onSelect={() => {}} onNewChat={() => {}} onDeleteChat={() => {}} />,
    );
    expect(screen.getByText('No matches found.')).toBeTruthy();
  });

  it('passes className, DOM attributes and ref to the panel', () => {
    let node: HTMLDivElement | null = null;
    setup({ className: 'mine', id: 'drawer', ref: (el) => { node = el; } });
    expect(node).toBe(screen.getByRole('dialog'));
    expect(node!.id).toBe('drawer');
    expect(node!.classList).toContain('mine');
  });
});
