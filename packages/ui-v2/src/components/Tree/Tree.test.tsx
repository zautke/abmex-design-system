// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { Button } from '../Button';
import { Tree, type TreeDropIndicatorProps } from './index';
import manifest from './Tree.manifest.json';

afterEach(cleanup);

// Every part but DropIndicator, which RAC renders only during a drag (its own test below).
const STATIC_PARTS = manifest.parts.filter((slot) => !slot.endsWith('drop-indicator'));

const Row = ({ id, title, children }: { id: string; title: string; children?: ReactNode }) => (
  <Tree.Item id={id} textValue={title}>
    <Tree.ItemContent>
      {({ hasChildItems }) => (<>{hasChildItems && <Tree.Chevron aria-label={`Toggle ${title}`}>›</Tree.Chevron>}{title}</>)}
    </Tree.ItemContent>
    {children}
  </Tree.Item>
);

describe('Tree (compound on RAC Tree)', () => {
  it('arrow keys expand and collapse through RAC; the Chevron is the ABMEX Button in slot "chevron"', async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    const { container } = render(
      <Tree aria-label="Files" onExpandedChange={onExpandedChange}>
        <Tree.Section>
          <Tree.Header>Workspace</Tree.Header>
          <Row id="src" title="src"><Row id="index" title="index.ts" /></Row>
        </Tree.Section>
        <Tree.LoadMoreItem isLoading>Loading…</Tree.LoadMoreItem>
      </Tree>,
    );
    expect(expectAnatomy(container, manifest)).toEqual(new Set(STATIC_PARTS));
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect([...onExpandedChange.mock.calls.at(-1)![0]]).toEqual(['src']);
    expect(screen.getByRole('row', { name: 'index.ts' })).toBeTruthy();
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Tree.Chevron>x</Tree.Chevron>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });

  it('DropIndicator (RAC DropIndicator): a keyboard drag shows one per drop position, each a Tree part', async () => {
    const user = userEvent.setup();
    function Droppable(props: { render?: TreeDropIndicatorProps['render'] }) {
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: () => {},
    renderDropIndicator: (target) => <Tree.DropIndicator target={target} className="mine" {...props} />,
  });
      return (
        <Tree aria-label="Files" dragAndDropHooks={dragAndDropHooks}>
          <Tree.Item id="a" textValue="a.txt"><Tree.ItemContent><Button slot="drag" aria-label="Move a.txt">≡</Button>a.txt</Tree.ItemContent></Tree.Item>
          <Tree.Item id="b" textValue="b.txt"><Tree.ItemContent><Button slot="drag" aria-label="Move b.txt">≡</Button>b.txt</Tree.ItemContent></Tree.Item>
        </Tree>
      );
    }
    const { container, rerender } = render(<Droppable />);
    expect(container.querySelector('[data-slot="tree-drop-indicator"]')).toBeNull();
    screen.getByRole('button', { name: 'Move a.txt' }).focus();
    await user.keyboard('{Enter}');
    const indicators = await waitFor(() => {
      const found = container.querySelectorAll<HTMLElement>('[data-slot="tree-drop-indicator"]');
      expect(found.length).toBeGreaterThan(1);
      return [...found];
    });
    for (const indicator of indicators) {
      expect(indicator.tagName).toBe('DIV');
      expect(indicator.classList).toContain('abmex-Tree-DropIndicator');
      expect(indicator.classList).toContain('drop-target:outline-primary');
      expect(indicator.classList).toContain('mine');
    }
    await waitFor(() => expect(indicators.filter((indicator) => indicator.hasAttribute('data-drop-target'))).toHaveLength(1));
    expect(container.querySelectorAll('[class*="react-aria-"]')).toHaveLength(0);
    expect(new Set([...expectAnatomy(container, manifest), ...STATIC_PARTS])).toEqual(new Set(manifest.parts));
    // A consumer's own `render` still gets the part's data-slot.
    rerender(<Droppable render={(dom) => <div {...dom} title="custom" />} />);
    await waitFor(() => expect(container.querySelector('[data-slot="tree-drop-indicator"][title="custom"]')).toBeTruthy());
    await user.keyboard('{Escape}');
  });

  it('DropIndicator outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Tree.DropIndicator target={{ type: 'root' }} />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
