// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Checkbox } from '../Checkbox';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { Button } from '../Button';
import { GridList, type GridListDropIndicatorProps } from './index';
import manifest from './GridList.manifest.json';

afterEach(cleanup);

// Every part but DropIndicator, which RAC renders only during a drag (its own test below).
const STATIC_PARTS = manifest.parts.filter((slot) => !slot.endsWith('drop-indicator'));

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
    expect(expectAnatomy(container, manifest)).toEqual(new Set(STATIC_PARTS));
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

  it('DropIndicator (RAC DropIndicator): a keyboard drag shows one per drop position, each a GridList part', async () => {
    const user = userEvent.setup();
    function Droppable(props: { render?: GridListDropIndicatorProps['render'] }) {
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: () => {},
    renderDropIndicator: (target) => <GridList.DropIndicator target={target} className="mine" {...props} />,
  });
      return (
        <GridList aria-label="Files" dragAndDropHooks={dragAndDropHooks}>
          <GridList.Item id="a" textValue="Report"><Button slot="drag" aria-label="Move Report">≡</Button>Report</GridList.Item>
          <GridList.Item id="b" textValue="Budget"><Button slot="drag" aria-label="Move Budget">≡</Button>Budget</GridList.Item>
        </GridList>
      );
    }
    const { container, rerender } = render(<Droppable />);
    expect(container.querySelector('[data-slot="grid-list-drop-indicator"]')).toBeNull();
    screen.getByRole('button', { name: 'Move Report' }).focus();
    await user.keyboard('{Enter}');
    const indicators = await waitFor(() => {
      const found = container.querySelectorAll<HTMLElement>('[data-slot="grid-list-drop-indicator"]');
      expect(found.length).toBeGreaterThan(1);
      return [...found];
    });
    for (const indicator of indicators) {
      expect(indicator.tagName).toBe('DIV');
      expect(indicator.classList).toContain('abmex-GridList-DropIndicator');
      expect(indicator.classList).toContain('drop-target:outline-primary');
      expect(indicator.classList).toContain('mine');
    }
    await waitFor(() => expect(indicators.filter((indicator) => indicator.hasAttribute('data-drop-target'))).toHaveLength(1));
    expect(container.querySelectorAll('[class*="react-aria-"]')).toHaveLength(0);
    expect(new Set([...expectAnatomy(container, manifest), ...STATIC_PARTS])).toEqual(new Set(manifest.parts));
    // A consumer's own `render` still gets the part's data-slot.
    rerender(<Droppable render={(dom) => <div {...dom} title="custom" />} />);
    await waitFor(() => expect(container.querySelector('[data-slot="grid-list-drop-indicator"][title="custom"]')).toBeTruthy());
    await user.keyboard('{Escape}');
  });

  it('DropIndicator outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<GridList.DropIndicator target={{ type: 'root' }} />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
