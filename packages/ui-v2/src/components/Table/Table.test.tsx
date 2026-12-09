// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Checkbox } from '../Checkbox';
import { ResizableTableContainer } from '../ResizableTableContainer';
import { Table } from './index';
import manifest from './Table.manifest.json';

afterEach(cleanup);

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
    expectAnatomy(container, manifest, { all: true });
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
});
