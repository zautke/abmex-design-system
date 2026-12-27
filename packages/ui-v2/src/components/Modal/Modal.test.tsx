// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Dialog, DialogTrigger } from '../Dialog';
import { Modal, ModalOverlay, type ModalProps } from './index';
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

  it('render (RAC): Modal forwards it to the box, alone and inside Modal.Overlay', () => {
    render(<Modal isOpen render={(props) => <div {...props} data-mine="alone" />}><Dialog aria-label="C">x</Dialog></Modal>);
    const box = document.querySelector('[data-slot="modal"]')!;
    expect(box.getAttribute('data-mine')).toBe('alone');
    expect(box.classList).toContain('abmex-Modal');
    cleanup();
    render(<Modal.Overlay isOpen><Modal render={(props) => <div {...props} data-mine="inside" />}><Dialog aria-label="C">x</Dialog></Modal></Modal.Overlay>);
    expect(document.querySelector('[data-slot="modal"]')!.getAttribute('data-mine')).toBe('inside');
  });
});

describe('Modal.Overlay (RAC ModalOverlay as a part, audit G3)', () => {
  it('is exported under RAC\'s name', () => {
    expect(ModalOverlay).toBe(Modal.Overlay);
  });

  it('wraps a Modal that then renders the box only; className and style are functions of RAC\'s render state; Modal\'s props stay on the box', async () => {
    const user = userEvent.setup();
    const seen = vi.fn();
    render(
      <DialogTrigger>
        <Button>Open</Button>
        <Modal.Overlay isDismissable lang="en" className={(state) => { seen(Object.keys(state).sort()); return 'mine'; }} style={({ isExiting }) => ({ cursor: isExiting ? 'wait' : 'pointer' })} render={(props) => <div {...props} data-rendered="" />}>
          <Modal lang="fr" data-box="">
            <Dialog aria-label="Confirm">x</Dialog>
          </Modal>
        </Modal.Overlay>
      </DialogTrigger>,
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expectAnatomy(document.body, manifest, { all: true });
    const overlays = document.querySelectorAll('[data-slot="modal-overlay"]');
    expect(overlays).toHaveLength(1);
    const overlay = overlays[0] as HTMLElement;
    expect([...overlay.classList]).toEqual(expect.arrayContaining(['abmex-Modal-Overlay', 'bg-backdrop', 'mine']));
    expect(overlay.lang).toBe('en');
    expect(overlay.style.cursor).toBe('pointer');
    expect(overlay.hasAttribute('data-rendered')).toBe(true);
    expect(seen).toHaveBeenCalledWith(['defaultClassName', 'isEntering', 'isExiting', 'state']);
    const box = document.querySelector('[data-slot="modal"]')!;
    expect(box.getAttribute('lang')).toBe('fr');
    expect(box.hasAttribute('data-box')).toBe(true);
    expect(overlay.contains(box)).toBe(true);
    await user.click(overlay);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('unstyled on the overlay reaches the Modal inside; a Modal nested in the content renders its own overlay again', () => {
    render(
      <Modal.Overlay isOpen unstyled>
        <Modal>
          <Dialog aria-label="Outer">
            <Modal isOpen><Dialog aria-label="Inner">x</Dialog></Modal>
          </Dialog>
        </Modal>
      </Modal.Overlay>,
    );
    expect(document.querySelectorAll('[data-slot="modal-overlay"]')).toHaveLength(2);
    // Each overlay is portalled to the body; find each from its dialog.
    const overlayOf = (name: string) => screen.getByRole('dialog', { name, hidden: true }).closest('[data-slot="modal-overlay"]')!;
    expect(overlayOf('Outer').classList).not.toContain('bg-backdrop');
    expect(screen.getByRole('dialog', { name: 'Outer', hidden: true }).closest('[data-slot="modal"]')!.classList).not.toContain('bg-overlay');
    expect(overlayOf('Inner').classList).toContain('bg-backdrop');
    expect(overlayOf('Inner')).not.toBe(overlayOf('Outer'));
  });
});
