// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Checkbox } from '../Checkbox';
import { GridList } from './index';
import manifest from './GridList.manifest.json';

afterEach(cleanup);

describe('GridList (atom with parts on RAC GridList)', () => {
  it('renders every part with no provider and RAC grid roles', () => {
    const { container } = render(
      <GridList aria-label="Files">
        <GridList.Section>
          <GridList.Header>Recent</GridList.Header>
          <GridList.Item id="a">Report.pdf</GridList.Item>
        </GridList.Section>
        <GridList.LoadMoreItem isLoading>Loading…</GridList.LoadMoreItem>
      </GridList>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('grid', { name: 'Files' })).toBeTruthy();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(0);
  });

  it('the ABMEX Checkbox in slot "selection" picks up RAC item context (CCC-7); keyboard selects', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <GridList aria-label="Files" selectionMode="multiple" onSelectionChange={onSelectionChange}>
        <GridList.Item id="a" textValue="Report"><Checkbox slot="selection" />Report</GridList.Item>
        <GridList.Item id="b" textValue="Budget"><Checkbox slot="selection" />Budget</GridList.Item>
      </GridList>,
    );
    const [first] = screen.getAllByRole('checkbox');
    expect(first!.getAttribute('aria-label')).toBeTruthy();
    await user.tab();
    await user.keyboard('{ArrowDown}');
    await user.keyboard(' ');
    expect([...onSelectionChange.mock.calls.at(-1)![0]]).toEqual(['b']);
    expect(screen.getAllByRole('checkbox')[1]).toHaveProperty('checked', true);
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<GridList.Item id="x">x</GridList.Item>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
