// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Header } from '../Header';
import { Keyboard } from '../Keyboard';
import { Popover } from '../Popover';
import { Separator } from '../Separator';
import * as entry from './index';
import { Menu, MenuTrigger } from './index';
import manifest from './Menu.manifest.json';

afterEach(cleanup);

const Fixture = ({ onAction = () => {} }: { onAction?: (key: unknown) => void }) => (
  <MenuTrigger>
    <Button>Actions</Button>
    <Popover>
      <Menu onAction={onAction}>
        <Menu.Section>
          <Header>File</Header>
          <Menu.Item id="open">Open <Keyboard>⌘O</Keyboard></Menu.Item>
          <Menu.Item id="rename">Rename</Menu.Item>
        </Menu.Section>
        <Separator />
        <Menu.Item id="delete">Delete</Menu.Item>
      </Menu>
    </Popover>
  </MenuTrigger>
);

describe('Menu (atom with parts on RAC Menu)', () => {
  it('exports the menu, its recipe and RAC MenuTrigger/SubmenuTrigger', () => {
    // RAC's contexts for the folder are re-exported beside the compound (OD-4); they are not parts.
    expect(Object.keys(entry).filter((name) => !name.endsWith('Context')).sort()).toEqual(['Menu', 'MenuTrigger', 'SubmenuTrigger', 'menuVariants']);
  });

  it('renders inline with no provider (CF-27)', () => {
    const { container } = render(<Menu aria-label="Inline"><Menu.Section><Menu.Item id="a">A</Menu.Item></Menu.Section><Menu.LoadMoreItem isLoading>Loading…</Menu.LoadMoreItem></Menu>);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('menuitem', { name: 'A' })).toBeTruthy();
  });

  it('keyboard: Enter opens from the trigger with focus on the first item; arrows move; Enter runs the action and closes; focus returns', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Fixture onAction={onAction} />);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: /Open/ }));
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Delete' }));
    await user.keyboard('{Enter}');
    expect(onAction.mock.calls[0]?.[0]).toBe('delete');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Menu.Item id="x">x</Menu.Item>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
