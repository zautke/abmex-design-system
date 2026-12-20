// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Checkbox } from '../Checkbox';
import { ResizableTableContainer } from '../ResizableTableContainer';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { Button } from '../Button';
import { Table, type TableDropIndicatorProps } from './index';
import manifest from './Table.manifest.json';

afterEach(cleanup);

// Every part but DropIndicator, which RAC renders only during a drag (its own test below).
const STATIC_PARTS = manifest.parts.filter((slot) => !slot.endsWith('drop-indicator'));

describe('Table (atom with parts on RAC Table)', () => {
  it('renders every part with RAC grid roles; sorting, keyboard selection through the ABMEX Checkbox in slot "selection"', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const onSelectionChange = vi.fn();
    const { container } = render(
      <ResizableTableContainer>
        <Table aria-label="Files" selectionMode="multiple" onSortChange={onSortChange} onSelectionChange={onSelectionChange}>
          <Table.Header>
            <Table.Column><Checkbox slot="selection" /></Table.Column>
            <Table.Column isRowHeader allowsSorting>Name<Table.ColumnResizer /></Table.Column>
            <Table.Column>Size</Table.Column>
          </Table.Header>
          <Table.Body>
            <Table.Row id="a"><Table.Cell><Checkbox slot="selection" /></Table.Cell><Table.Cell>a.txt</Table.Cell><Table.Cell>1 KB</Table.Cell></Table.Row>
            <Table.Row id="b"><Table.Cell><Checkbox slot="selection" /></Table.Cell><Table.Cell>b.txt</Table.Cell><Table.Cell>2 KB</Table.Cell></Table.Row>
            <Table.LoadMoreItem isLoading>Loading…</Table.LoadMoreItem>
          </Table.Body>
          <Table.Footer><Table.Row><Table.Cell>Total</Table.Cell><Table.Cell>2 files</Table.Cell><Table.Cell>3 KB</Table.Cell></Table.Row></Table.Footer>
        </Table>
      </ResizableTableContainer>,
    );
    expect(expectAnatomy(container, manifest)).toEqual(new Set(STATIC_PARTS));
    expect(screen.getByRole('grid', { name: 'Files' })).toBeTruthy();
    await user.click(screen.getByRole('columnheader', { name: /Name/ }));
    expect(onSortChange.mock.calls[0]?.[0]).toMatchObject({ direction: 'ascending' });
    await user.click(screen.getAllByRole('checkbox')[2]!);
    expect([...onSelectionChange.mock.calls.at(-1)![0]]).toEqual(['b']);
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Table.Cell>x</Table.Cell>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });

  it('DropIndicator (RAC DropIndicator): a keyboard drag shows one per drop position, each a Table part', async () => {
    const user = userEvent.setup();
    function Droppable(props: { render?: TableDropIndicatorProps['render'] }) {
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: () => {},
    renderDropIndicator: (target) => <Table.DropIndicator target={target} className="mine" {...props} />,
  });
      return (
        <Table aria-label="Files" dragAndDropHooks={dragAndDropHooks}>
          <Table.Header><Table.Column aria-label="Move" /><Table.Column isRowHeader>Name</Table.Column></Table.Header>
          <Table.Body>
            <Table.Row id="a"><Table.Cell><Button slot="drag" aria-label="Move a.txt">≡</Button></Table.Cell><Table.Cell>a.txt</Table.Cell></Table.Row>
            <Table.Row id="b"><Table.Cell><Button slot="drag" aria-label="Move b.txt">≡</Button></Table.Cell><Table.Cell>b.txt</Table.Cell></Table.Row>
          </Table.Body>
        </Table>
      );
    }
    const { container, rerender } = render(<Droppable />);
    expect(container.querySelector('[data-slot="table-drop-indicator"]')).toBeNull();
    screen.getByRole('button', { name: 'Move a.txt' }).focus();
    await user.keyboard('{Enter}');
    const indicators = await waitFor(() => {
      const found = container.querySelectorAll<HTMLElement>('[data-slot="table-drop-indicator"]');
      expect(found.length).toBeGreaterThan(1);
      return [...found];
    });
    for (const indicator of indicators) {
      expect(indicator.tagName).toBe('TR');
      expect(indicator.classList).toContain('abmex-Table-DropIndicator');
      expect(indicator.classList).toContain('drop-target:outline-primary');
      expect(indicator.classList).toContain('mine');
    }
    await waitFor(() => expect(indicators.filter((indicator) => indicator.hasAttribute('data-drop-target'))).toHaveLength(1));
    expect(container.querySelectorAll('[class*="react-aria-"]')).toHaveLength(0);
    expect(new Set([...expectAnatomy(container, manifest), ...STATIC_PARTS])).toEqual(new Set(manifest.parts));
    // A consumer's own `render` still gets the part's data-slot.
    rerender(<Droppable render={(dom) => <tr {...(dom as object)} title="custom" />} />);
    await waitFor(() => expect(container.querySelector('[data-slot="table-drop-indicator"][title="custom"]')).toBeTruthy());
    await user.keyboard('{Escape}');
  });

  it('DropIndicator outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Table.DropIndicator target={{ type: 'root' }} />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
