// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { TagGroup } from './index';
import manifest from './TagGroup.manifest.json';

afterEach(cleanup);

describe('TagGroup (compound on RAC TagGroup)', () => {
  it('renders every part; the Remove part is the ABMEX Button in RAC slot "remove"; Delete and the button remove', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const { container } = render(
      <TagGroup onRemove={onRemove}>
        <TagGroup.Label>Labels</TagGroup.Label>
        <TagGroup.List>
          <TagGroup.Tag id="bug" textValue="bug">bug <TagGroup.Remove>×</TagGroup.Remove></TagGroup.Tag>
          <TagGroup.Tag id="docs" textValue="docs">docs <TagGroup.Remove>×</TagGroup.Remove></TagGroup.Tag>
        </TagGroup.List>
        <TagGroup.Description>Up to five.</TagGroup.Description>
        <TagGroup.ErrorMessage>Too many.</TagGroup.ErrorMessage>
      </TagGroup>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.tab();
    await user.keyboard('{Delete}');
    expect([...onRemove.mock.calls[0]![0]]).toEqual(['bug']);
    await user.click(screen.getAllByRole('button')[1]!);
    expect([...onRemove.mock.calls[1]![0]]).toEqual(['docs']);
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<TagGroup.Remove>x</TagGroup.Remove>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
