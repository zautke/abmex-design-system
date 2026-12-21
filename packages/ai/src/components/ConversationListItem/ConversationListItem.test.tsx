// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ConversationListItem, type ConversationListItemProps } from './index';

// jsdom lacks CSS.escape, which React Aria's focus management calls; browsers have it.
if (!globalThis.CSS?.escape) Object.assign(globalThis, { CSS: { escape: (value: string) => value.replace(/([^\w-])/g, '\\$1') } });

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const conversation = { id: 'c1', title: 'Planning the example project' };

function setup(props: Partial<ConversationListItemProps> = {}) {
  const calls = { onSelect: vi.fn(), onDelete: vi.fn(), onRename: vi.fn() };
  render(
    <ul>
      <ConversationListItem conversation={conversation} isActive={false} {...calls} {...props} />
    </ul>,
  );
  return calls;
}

// The options button opens its menu from the keyboard, as a user would.
function openMenu() {
  fireEvent.keyDown(screen.getByRole('button', { name: `Options for ${conversation.title}` }), { key: 'ArrowDown' });
  return screen.getByRole('menu');
}

function choose(name: string) {
  const item = screen.getByRole('menuitem', { name });
  fireEvent.keyDown(item, { key: 'Enter' });
  fireEvent.keyUp(item, { key: 'Enter' });
}

describe('ConversationListItem (on ui-v2 Button, Menu, Popover and Input)', () => {
  it('the title button selects; the active row is marked current', () => {
    const calls = setup({ isActive: true });
    const row = screen.getByRole('button', { name: conversation.title });
    expect(row.getAttribute('aria-current')).toBe('true');
    fireEvent.click(row);
    expect(calls.onSelect).toHaveBeenCalledWith('c1');
    expect(screen.getByRole('listitem').classList).toContain('abmex-ConversationListItem');
  });

  it('Rename: the menu swaps the title for an input; Enter commits a changed title, empty cancels', () => {
    const calls = setup();
    openMenu();
    choose('Rename');
    const input = screen.getByRole('textbox', { name: `Rename ${conversation.title}` }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: '  Renamed  ' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(calls.onRename).toHaveBeenCalledWith('c1', 'Renamed');
    expect(screen.queryByRole('textbox')).toBeNull();

    openMenu();
    choose('Rename');
    const again = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(again, { target: { value: '   ' } });
    fireEvent.keyDown(again, { key: 'Enter' });
    expect(calls.onRename).toHaveBeenCalledTimes(1);
  });

  it('Delete asks first: only the explicit Delete button calls onDelete; Cancel and Escape disarm', () => {
    const calls = setup();
    openMenu();
    choose('Delete');
    const group = screen.getByRole('group', { name: 'Confirm delete conversation' });
    expect(calls.onDelete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('group')).toBeNull();
    expect(calls.onDelete).not.toHaveBeenCalled();

    openMenu();
    choose('Delete');
    fireEvent.keyDown(screen.getByRole('group'), { key: 'Escape' });
    expect(screen.queryByRole('group')).toBeNull();

    openMenu();
    choose('Delete');
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(calls.onDelete).toHaveBeenCalledWith('c1');
    expect(group.isConnected).toBe(false);
  });

  it('the Delete confirm disarms itself after four seconds', () => {
    vi.useFakeTimers();
    setup();
    openMenu();
    choose('Delete');
    expect(screen.getByRole('group')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(4000); });
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('without onRename the menu offers Delete only', () => {
    setup({ onRename: undefined });
    openMenu();
    expect(screen.queryByRole('menuitem', { name: 'Rename' })).toBeNull();
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toBeTruthy();
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLLIElement | null = null;
    setup({ className: 'mine', id: 'row', ref: (el) => { node = el; } });
    expect(node).toBe(screen.getByRole('listitem'));
    expect(node!.id).toBe('row');
    expect(node!.classList).toContain('mine');
  });
});
