// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Header } from '../Header';
import { ListBox, type ListBoxProps } from './index';
import manifest from './ListBox.manifest.json';

afterEach(cleanup);

const Fixture = (props: ListBoxProps) => (
  <ListBox aria-label="Fruit" selectionMode="single" {...props}>
    <ListBox.Section>
      <Header>Citrus</Header>
      <ListBox.Item id="lemon">Lemon</ListBox.Item>
      <ListBox.Item id="lime">Lime</ListBox.Item>
    </ListBox.Section>
    <ListBox.Item id="apple" isDisabled>Apple</ListBox.Item>
    <ListBox.LoadMoreItem isLoading>Loading more…</ListBox.LoadMoreItem>
  </ListBox>
);

describe('ListBox (atom with parts on RAC ListBox)', () => {
  it('renders every part with no provider and RAC roles (CF-02, CF-27)', () => {
    const { container } = render(<Fixture />);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('listbox', { name: 'Fruit' })).toBeTruthy();
    expect(screen.getAllByRole('option').filter((o) => o.dataset.slot === 'list-box-item')).toHaveLength(3);
    expect(screen.getByRole('group').getAttribute('aria-labelledby')).toBe(screen.getByText('Citrus').id);
  });

  it('keyboard: Tab focuses the first item, arrows move, Space selects, disabled item is skipped, Tab leaves', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<><Fixture onSelectionChange={onSelectionChange} /><button type="button">After</button></>);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Lemon' }));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Lime' }));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Lime' }));
    await user.keyboard(' ');
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    expect([...onSelectionChange.mock.calls[0]![0]]).toEqual(['lime']);
    expect(screen.getByRole('option', { name: 'Lime' }).classList).toContain('data-selected:bg-primary-soft');
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('RAC dynamic collections: items plus a render function', () => {
    const items = [{ id: 'a', name: 'Alpha' }, { id: 'b', name: 'Beta' }];
    render(<ListBox aria-label="Dynamic" items={items}>{(item) => <ListBox.Item id={item.id}>{item.name}</ListBox.Item>}</ListBox>);
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Alpha', 'Beta']);
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ListBox.Item id="x">x</ListBox.Item>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
