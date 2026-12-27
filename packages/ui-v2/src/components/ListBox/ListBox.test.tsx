// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { GridList } from '../GridList';
import { Header } from '../Header';
import { Menu } from '../Menu';
import { Table } from '../Table';
import { Tree } from '../Tree';
import { ListLayout, TableLayout, Virtualizer } from '../Virtualizer';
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

// Inside RAC's Virtualizer the root must be a block with no padding, or the layout's full-height
// sizer shrinks to the viewport and the list cannot scroll (seen in a browser: tests/browser).
describe('ListBox, GridList, Tree and Menu inside Virtualizer', () => {
  const roots = [
    ['listbox', (key: string) => <ListBox key={key} aria-label={key}><ListBox.Item id="a">A</ListBox.Item></ListBox>],
    ['grid', (key: string) => <GridList key={key} aria-label={key}><GridList.Item id="a">A</GridList.Item></GridList>],
    ['treegrid', (key: string) => <Tree key={key} aria-label={key}><Tree.Item id="a" textValue="A"><Tree.ItemContent>A</Tree.ItemContent></Tree.Item></Tree>],
    ['menu', (key: string) => <Menu key={key} aria-label={key}><Menu.Item id="a">A</Menu.Item></Menu>],
  ] as const;

  it.each(roots)('%s: block without padding when virtualized, the padded flex column otherwise', (role, build) => {
    render(<><Virtualizer layout={ListLayout}>{build('virtual')}</Virtualizer>{build('plain')}</>);
    const classes = (name: string) => [...screen.getByRole(role, { name }).classList];
    expect(classes('virtual')).toEqual(expect.arrayContaining(['block', 'p-0', 'overflow-auto']));
    expect(classes('virtual')).not.toEqual(expect.arrayContaining(['flex']));
    expect(classes('virtual')).not.toContain('p-1');
    expect(classes('plain')).toEqual(expect.arrayContaining(['flex', 'flex-col', 'gap-0.5', 'p-1', 'overflow-auto']));
    expect(classes('plain')).not.toContain('block');
    expect(classes('plain')).not.toContain('p-0');
  });

  it('Table: the scroll container when virtualized, unchanged otherwise', () => {
    const build = (name: string) => (
      <Table aria-label={name}>
        <Table.Header><Table.Column isRowHeader>Name</Table.Column></Table.Header>
        <Table.Body><Table.Row><Table.Cell>A</Table.Cell></Table.Row></Table.Body>
      </Table>
    );
    render(<><Virtualizer layout={TableLayout}>{build('virtual')}</Virtualizer>{build('plain')}</>);
    expect([...screen.getByRole('grid', { name: 'virtual' }).classList]).toContain('overflow-auto');
    expect([...screen.getByRole('grid', { name: 'plain' }).classList]).toEqual(['abmex-Table', 'w-full', 'border-collapse', 'text-sm', 'text-fg', 'outline-none']);
  });

  it('a consumer class still wins over the virtualized default', () => {
    render(<Virtualizer layout={ListLayout}><ListBox aria-label="Padded" className="p-2"><ListBox.Item id="a">A</ListBox.Item></ListBox></Virtualizer>);
    expect([...screen.getByRole('listbox', { name: 'Padded' }).classList]).toEqual(expect.arrayContaining(['block', 'p-2']));
  });
});
