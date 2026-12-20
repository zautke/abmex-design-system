// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Modal } from '../Modal';
import * as entry from './index';
import { Dialog, DialogTrigger } from './index';
import manifest from './Dialog.manifest.json';

afterEach(cleanup);

describe('Dialog (compound on RAC Dialog)', () => {
  it('exports the compound, its recipe and RAC DialogTrigger', () => {
    // RAC's contexts for the folder are re-exported beside the compound (OD-4); they are not parts.
    expect(Object.keys(entry).filter((name) => !name.endsWith('Context')).sort()).toEqual(['Dialog', 'DialogTrigger', 'dialogVariants']);
  });

  it('renders inline with no provider; Title labels it and Description describes it through RAC slots (CCC-7)', () => {
    const { container } = render(
      <Dialog>
        <Dialog.Title>Delete "Notes"?</Dialog.Title>
        <Dialog.Description>This cannot be undone.</Dialog.Description>
        <Dialog.Close>Cancel</Dialog.Close>
      </Dialog>,
    );
    expectAnatomy(container, manifest, { all: true });
    screen.getByRole('dialog', { name: 'Delete "Notes"?' });
    // RAC 1.23 routes the description through TextContext slot "description" but, for plain RAC too,
    // leaves aria-describedby unset in jsdom (checked 2026-12-08); the part sits in the slot as RAC expects.
    expect(screen.getByText('This cannot be undone.').getAttribute('slot')).toBe('description');
    expect(screen.getByRole('heading', { level: 2 }).classList).toContain('abmex-Heading');
  });

  it('keyboard: Close (slot "close") closes it from inside a Modal and focus returns to the trigger', async () => {
    const user = userEvent.setup();
    render(
      <DialogTrigger>
        <Button>Delete</Button>
        <Modal>
          <Dialog>
            <Dialog.Title>Delete?</Dialog.Title>
            <Dialog.Close>Cancel</Dialog.Close>
          </Dialog>
        </Modal>
      </DialogTrigger>,
    );
    await user.tab();
    await user.keyboard('{Enter}');
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Delete' })));
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const element of [<Dialog.Title>x</Dialog.Title>, <Dialog.Description>x</Dialog.Description>, <Dialog.Close>x</Dialog.Close>]) {
      expect(() => render(element)).toThrow(OrphanPartError);
      cleanup();
    }
    quiet.mockRestore();
  });
});
