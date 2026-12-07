// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { Dialog } from '@abmex/ui';

afterEach(cleanup);

const Basic = (props: Parameters<typeof Dialog>[0]) => (
  <Dialog {...props}>
    <Dialog.Trigger>Open</Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Rename</Dialog.Title>
        <Dialog.Description>Pick a new name.</Dialog.Description>
      </Dialog.Header>
      <input aria-label="Name" />
      <Dialog.Footer><Dialog.Close>Cancel</Dialog.Close></Dialog.Footer>
    </Dialog.Content>
  </Dialog>
);

const open = () => act(() => { fireEvent.click(screen.getByRole('button', { name: 'Open' })); });

it('opens from the trigger and closes from a close part (uncontrolled)', () => {
  render(<Basic />);
  expect(screen.queryByRole('dialog')).toBeNull();
  open();
  const dialog = screen.getByRole('dialog');
  expect(dialog.getAttribute('aria-labelledby')).toBe(screen.getByText('Rename').id);
  expect(dialog.getAttribute('aria-describedby')).toBe(screen.getByText('Pick a new name.').id);
  act(() => { fireEvent.click(screen.getByRole('button', { name: 'Cancel' })); });
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('honours defaultOpen', () => {
  render(<Basic defaultOpen />);
  expect(screen.getByRole('dialog')).toBeTruthy();
});

it('is controlled by open and reports onOpenChange', () => {
  const change = vi.fn();
  const view = render(<Basic open={false} onOpenChange={change} />);
  open();
  expect(change).toHaveBeenLastCalledWith(true);
  expect(screen.queryByRole('dialog')).toBeNull();
  view.rerender(<Basic open onOpenChange={change} />);
  expect(screen.getByRole('dialog')).toBeTruthy();
  act(() => { fireEvent.click(screen.getByRole('button', { name: 'Close' })); });
  expect(change).toHaveBeenLastCalledWith(false);
  expect(screen.getByRole('dialog')).toBeTruthy();
});

it('closes on Escape and returns focus to the trigger', async () => {
  function Harness() {
    const [isOpen, setOpen] = useState(false);
    return <Basic open={isOpen} onOpenChange={setOpen} />;
  }
  render(<Harness />);
  const trigger = screen.getByRole('button', { name: 'Open' });
  act(() => trigger.focus());
  open();
  const dialog = screen.getByRole('dialog');
  await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  act(() => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }); });
  expect(screen.queryByRole('dialog')).toBeNull();
  await waitFor(() => expect(document.activeElement).toBe(trigger));
});

it('marks every part with data-slot and portals the overlay on the modal stacking layer', () => {
  const view = render(<Basic defaultOpen />);
  const dialog = screen.getByRole('dialog');
  expect(view.container.contains(dialog)).toBe(false);
  expect(screen.getByRole('button', { name: 'Open', hidden: true }).dataset.slot).toBe('dialog-trigger');
  expect(dialog.dataset.slot).toBe('dialog-content');
  const slots = [...document.querySelectorAll('[data-slot^="dialog-"]')].map(el => el.getAttribute('data-slot'));
  for (const slot of ['dialog-overlay', 'dialog-header', 'dialog-title', 'dialog-description', 'dialog-footer', 'dialog-close'])
    expect(slots).toContain(slot);
  expect(document.querySelector('[data-slot="dialog-overlay"]')!.className).toContain('z-layer-modal');
});

it('applies slotProps under part props and drops system styling when unstyled', () => {
  render(
    <Dialog defaultOpen unstyled slotProps={{ content: { className: 'from-slot', 'data-extra': 'yes' }, title: { className: 'slot-title' } }}>
      <Dialog.Content><Dialog.Title className="own-title">T</Dialog.Title></Dialog.Content>
    </Dialog>,
  );
  const dialog = screen.getByRole('dialog');
  expect(dialog.className).toContain('from-slot');
  expect(dialog.getAttribute('data-extra')).toBe('yes');
  expect(dialog.className).not.toContain('bg-overlay');
  const title = screen.getByText('T');
  expect(title.className).toContain('slot-title');
  expect(title.className).toContain('own-title');
});

it('throws a named error for a part outside its root', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<Dialog.Title>x</Dialog.Title>)).toThrow(expect.objectContaining({ name: 'OrphanPartError', code: 'ABMEX_ORPHAN_PART' }));
});
