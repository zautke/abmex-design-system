// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Dialog, DialogTrigger } from '../Dialog';
import { Modal, type ModalProps } from './index';
import manifest from './Modal.manifest.json';

afterEach(cleanup);

const Fixture = (props: Omit<ModalProps, 'children'>) => (
  <DialogTrigger>
    <Button>Open</Button>
    <Modal {...props}>
      <Dialog aria-label="Confirm">
        <Button>Inside</Button>
      </Dialog>
    </Modal>
  </DialogTrigger>
);

describe('Modal (atom on RAC Modal + ModalOverlay)', () => {
  it('opens from its trigger with overlay and box parts; focus moves in and stays in on Tab; Escape closes', async () => {
    const user = userEvent.setup();
    render(<Fixture />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expectAnatomy(document.body, manifest, { all: true });
    const inside = screen.getByRole('button', { name: 'Inside' });
    await user.tab();
    expect(document.activeElement).toBe(inside);
    await user.tab();
    expect(document.activeElement).toBe(inside);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('isDismissable: pressing the backdrop closes (RAC prop passed to the overlay)', async () => {
    const user = userEvent.setup();
    render(<Fixture isDismissable />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.click(document.querySelector('[data-slot="modal-overlay"]')!);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('slotProps.overlay (OD-2): object or state function; className merges, other keys win', async () => {
    const user = userEvent.setup();
    const seen = vi.fn();
    render(<Fixture slotProps={{ overlay: (state) => { seen(state.isEntering); return { className: 'mine', title: 'Backdrop' }; } }} />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const overlay = document.querySelector('[data-slot="modal-overlay"]')!;
    expect(overlay.classList).toContain('abmex-Modal-Overlay');
    expect(overlay.classList).toContain('bg-backdrop');
    expect(overlay.classList).toContain('mine');
    expect(overlay.getAttribute('title')).toBe('Backdrop');
    expect(seen).toHaveBeenCalled();
  });

  it('controlled isOpen with onOpenChange, without a trigger', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Modal isOpen onOpenChange={onOpenChange}><Dialog aria-label="C">x</Dialog></Modal>);
    expect(screen.getByRole('dialog')).toBeTruthy();
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
