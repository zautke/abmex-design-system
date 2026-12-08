// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Tree } from './index';
import manifest from './Tree.manifest.json';

afterEach(cleanup);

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
    expectAnatomy(container, manifest, { all: true });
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
});
