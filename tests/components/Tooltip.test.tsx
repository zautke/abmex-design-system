// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Tooltip } from '@abmex/ui';

afterEach(cleanup);

const Basic = (props: Parameters<typeof Tooltip>[0]) => (
  <Tooltip delay={0} closeDelay={0} {...props}>
    <Tooltip.Trigger>Save</Tooltip.Trigger>
    <Tooltip.Content>Save the draft</Tooltip.Content>
  </Tooltip>
);
// The engine opens a tooltip on focus only after keyboard interaction.
const keyboardFocus = (el: HTMLElement) => act(() => { fireEvent.keyDown(document.body, { key: 'Tab' }); fireEvent.keyUp(document.body, { key: 'Tab' }); el.focus(); });

it('opens on keyboard focus and closes on blur (uncontrolled)', () => {
  render(<Basic />);
  const trigger = screen.getByRole('button', { name: 'Save' });
  expect(screen.queryByRole('tooltip')).toBeNull();
  keyboardFocus(trigger);
  const tip = screen.getByRole('tooltip');
  expect(tip.textContent).toBe('Save the draft');
  expect(trigger.getAttribute('aria-describedby')).toBe(tip.id);
  act(() => trigger.blur());
  expect(screen.queryByRole('tooltip')).toBeNull();
});

it('honours defaultOpen', () => {
  render(<Basic defaultOpen />);
  expect(screen.getByRole('tooltip')).toBeTruthy();
});

it('is controlled by open and reports onOpenChange', () => {
  const change = vi.fn();
  const view = render(<Basic open={false} onOpenChange={change} />);
  keyboardFocus(screen.getByRole('button', { name: 'Save' }));
  expect(change).toHaveBeenLastCalledWith(true);
  expect(screen.queryByRole('tooltip')).toBeNull();
  view.rerender(<Basic open onOpenChange={change} />);
  expect(screen.getByRole('tooltip')).toBeTruthy();
});

it('closes on Escape and keeps focus on the trigger', () => {
  render(<Basic />);
  const trigger = screen.getByRole('button', { name: 'Save' });
  keyboardFocus(trigger);
  expect(screen.getByRole('tooltip')).toBeTruthy();
  act(() => { fireEvent.keyDown(trigger, { key: 'Escape' }); });
  expect(screen.queryByRole('tooltip')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it('marks parts with data-slot, portals the content and puts it on the tooltip stacking layer', () => {
  const view = render(<Basic defaultOpen />);
  const tip = screen.getByRole('tooltip');
  expect(tip.dataset.slot).toBe('tooltip-content');
  expect(view.container.contains(tip)).toBe(false);
  expect(tip.style.zIndex).toBe('var(--layer-tooltip)');
  expect(screen.getByRole('button', { name: 'Save' }).dataset.slot).toBe('tooltip-trigger');
});

it('applies slotProps and unstyled', () => {
  render(<Basic defaultOpen unstyled slotProps={{ content: { className: 'from-slot' } }} />);
  const tip = screen.getByRole('tooltip');
  expect(tip.className).toContain('from-slot');
  expect(tip.className).not.toContain('bg-overlay');
});

it('throws a named error for a part outside its root', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<Tooltip.Trigger>x</Tooltip.Trigger>)).toThrow(expect.objectContaining({ code: 'ABMEX_ORPHAN_PART' }));
});
