// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Header } from '../Header';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { ListBox, type ListBoxDropIndicatorProps, type ListBoxProps } from './index';
import manifest from './ListBox.manifest.json';

afterEach(cleanup);

// Every part but DropIndicator, which RAC renders only during a drag (its own test below).
const STATIC_PARTS = manifest.parts.filter((slot) => !slot.endsWith('drop-indicator'));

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
    expect(expectAnatomy(container, manifest)).toEqual(new Set(STATIC_PARTS));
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
    expect(screen.getByRole('option', { name: 'Lime' }).classList).toContain('selected:bg-primary-soft');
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

  it('DropIndicator (RAC DropIndicator): a keyboard drag shows one per drop position, each a ListBox part', async () => {
    const user = userEvent.setup();
    function Droppable(props: { render?: ListBoxDropIndicatorProps['render'] }) {
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: () => {},
    renderDropIndicator: (target) => <ListBox.DropIndicator target={target} className="mine" {...props} />,
  });
      return (
        <ListBox aria-label="Fruit" dragAndDropHooks={dragAndDropHooks}>
          <ListBox.Item id="lemon">Lemon</ListBox.Item>
          <ListBox.Item id="lime">Lime</ListBox.Item>
        </ListBox>
      );
    }
    const { container, rerender } = render(<Droppable />);
    expect(container.querySelector('[data-slot="list-box-drop-indicator"]')).toBeNull();
    await user.tab();
    await user.keyboard('{Enter}');
    const indicators = await waitFor(() => {
      const found = container.querySelectorAll<HTMLElement>('[data-slot="list-box-drop-indicator"]');
      expect(found.length).toBeGreaterThan(1);
      return [...found];
    });
    for (const indicator of indicators) {
      expect(indicator.tagName).toBe('DIV');
      expect(indicator.classList).toContain('abmex-ListBox-DropIndicator');
      expect(indicator.classList).toContain('drop-target:outline-primary');
      expect(indicator.classList).toContain('mine');
    }
    await waitFor(() => expect(indicators.filter((indicator) => indicator.hasAttribute('data-drop-target'))).toHaveLength(1));
    expect(container.querySelectorAll('[class*="react-aria-"]')).toHaveLength(0);
    expect(new Set([...expectAnatomy(container, manifest), ...STATIC_PARTS])).toEqual(new Set(manifest.parts));
    // A consumer's own `render` still gets the part's data-slot.
    rerender(<Droppable render={(dom) => <div {...dom} title="custom" />} />);
    await waitFor(() => expect(container.querySelector('[data-slot="list-box-drop-indicator"][title="custom"]')).toBeTruthy());
    await user.keyboard('{Escape}');
  });

  it('DropIndicator outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ListBox.DropIndicator target={{ type: 'root' }} />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
