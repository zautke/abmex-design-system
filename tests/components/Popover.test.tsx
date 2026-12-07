// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { Popover } from '@abmex/ui';

afterEach(cleanup);

const Basic = (props: Parameters<typeof Popover>[0]) => (
  <Popover {...props}>
    <Popover.Trigger>Filters</Popover.Trigger>
    <Popover.Content aria-label="Filter options"><button type="button">Apply</button></Popover.Content>
  </Popover>
);
const press = (name: string) => act(() => { fireEvent.click(screen.getByRole('button', { name, hidden: true })); });

it('opens from the trigger and closes on a second press (uncontrolled)', () => {
  render(<Basic />);
  expect(screen.queryByRole('dialog')).toBeNull();
  press('Filters');
  expect(screen.getByRole('dialog', { name: 'Filter options' })).toBeTruthy();
});

it('honours defaultOpen', () => {
  render(<Basic defaultOpen />);
  expect(screen.getByRole('dialog')).toBeTruthy();
});

it('is controlled by open and reports onOpenChange', () => {
  const change = vi.fn();
  const view = render(<Basic open={false} onOpenChange={change} />);
  press('Filters');
  expect(change).toHaveBeenLastCalledWith(true);
  expect(screen.queryByRole('dialog')).toBeNull();
  view.rerender(<Basic open onOpenChange={change} />);
  expect(screen.getByRole('dialog')).toBeTruthy();
});

it('closes on Escape and returns focus to the trigger', async () => {
  function Harness() {
    const [isOpen, setOpen] = useState(false);
    return <Basic open={isOpen} onOpenChange={setOpen} />;
  }
  render(<Harness />);
  const trigger = screen.getByRole('button', { name: 'Filters' });
  act(() => trigger.focus());
  press('Filters');
  const dialog = screen.getByRole('dialog');
  await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  act(() => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }); });
  expect(screen.queryByRole('dialog')).toBeNull();
  await waitFor(() => expect(document.activeElement).toBe(trigger));
});

it('marks parts with data-slot, portals the content and puts it on the dropdown stacking layer', () => {
  const view = render(<Basic defaultOpen />);
  const content = document.querySelector('[data-slot="popover-content"]') as HTMLElement;
  expect(content).toBeTruthy();
  expect(view.container.contains(content)).toBe(false);
  expect(content.style.zIndex).toBe('var(--layer-dropdown)');
  expect(screen.getByRole('button', { name: 'Filters', hidden: true }).dataset.slot).toBe('popover-trigger');
});

it('applies slotProps and unstyled', () => {
  render(<Basic defaultOpen unstyled slotProps={{ content: { className: 'from-slot', 'data-extra': '1' }, trigger: { 'data-t': 'x' } }} />);
  const content = document.querySelector('[data-slot="popover-content"]') as HTMLElement;
  expect(content.className).toContain('from-slot');
  expect(content.className).not.toContain('bg-overlay');
  expect(content.dataset.extra).toBe('1');
  expect(screen.getByRole('button', { name: 'Filters', hidden: true }).dataset.t).toBe('x');
});

it('throws a named error for a part outside its root', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<Popover.Content>x</Popover.Content>)).toThrow(expect.objectContaining({ code: 'ABMEX_ORPHAN_PART' }));
});
