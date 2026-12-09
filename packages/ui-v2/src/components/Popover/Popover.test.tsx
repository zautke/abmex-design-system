// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Dialog, DialogTrigger } from '../Dialog';
import { Popover } from './index';
import manifest from './Popover.manifest.json';

afterEach(cleanup);

const Fixture = () => (
  <DialogTrigger>
    <Button>Open</Button>
    <Popover>
      <Dialog aria-label="Details">Popover content</Dialog>
    </Popover>
  </DialogTrigger>
);

describe('Popover (atom on RAC Popover)', () => {
  it('renders nothing until its trigger opens it (no provider needed for the closed state)', () => {
    render(<Fixture />);
    expect(screen.queryByText('Popover content')).toBeNull();
  });

  it('keyboard: Enter on the trigger opens it via RAC PopoverContext, focus moves in, Escape closes and restores focus', async () => {
    const user = userEvent.setup();
    render(<Fixture />);
    await user.tab();
    await user.keyboard('{Enter}');
    const dialog = screen.getByRole('dialog', { name: 'Details' });
    expect(document.activeElement).toBe(dialog);
    expectAnatomy(document.body, manifest, { all: true });
    expect(document.querySelector('[data-slot="popover"]')!.classList).toContain('bg-overlay');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Open' })));
  });

  it('unstyled keeps only its identity class', async () => {
    const user = userEvent.setup();
    render(<DialogTrigger><Button>Open</Button><Popover unstyled><Dialog aria-label="D">x</Dialog></Popover></DialogTrigger>);
    await user.click(screen.getByRole('button'));
    expect(document.querySelector('[data-slot="popover"]')!.getAttribute('class')).toBe('abmex-Popover');
  });
});
