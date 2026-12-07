// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { DropdownMenu } from '@abmex/ui';

afterEach(cleanup);
// jsdom has no CSS.escape; the engine's menu uses it to find items by key.
(globalThis as { CSS?: { escape?: (v: string) => string } }).CSS ??= {};
globalThis.CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (ch) => `\\${ch}`);

function Basic({ onRename, onWrap, onDensity, ...props }: Parameters<typeof DropdownMenu>[0] & { onRename?: () => void; onWrap?: (on: boolean) => void; onDensity?: (v: string) => void }) {
  return (
    <DropdownMenu {...props}>
      <DropdownMenu.Trigger>Actions</DropdownMenu.Trigger>
      <DropdownMenu.Content aria-label="Actions">
        <DropdownMenu.Group aria-label="Edit">
          <DropdownMenu.Label>Edit</DropdownMenu.Label>
          <DropdownMenu.Item onAction={onRename} textValue="Rename">Rename<DropdownMenu.Shortcut>⌘R</DropdownMenu.Shortcut></DropdownMenu.Item>
          <DropdownMenu.Item disabled>Delete</DropdownMenu.Item>
        </DropdownMenu.Group>
        <DropdownMenu.Separator />
        <DropdownMenu.CheckboxItem defaultChecked onCheckedChange={onWrap}>Wrap lines</DropdownMenu.CheckboxItem>
        <DropdownMenu.RadioGroup aria-label="Density" defaultValue="cozy" onValueChange={onDensity}>
          <DropdownMenu.RadioItem value="cozy">Cozy</DropdownMenu.RadioItem>
          <DropdownMenu.RadioItem value="compact">Compact</DropdownMenu.RadioItem>
        </DropdownMenu.RadioGroup>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent aria-label="Share">
            <DropdownMenu.Item>Copy link</DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
}
const openMenu = () => act(() => { fireEvent.click(screen.getByRole('button', { name: 'Actions', hidden: true })); });

it('opens from the trigger, runs an item action and closes (uncontrolled)', () => {
  const rename = vi.fn();
  render(<Basic onRename={rename} />);
  expect(screen.queryByRole('menu')).toBeNull();
  openMenu();
  expect(screen.getByRole('menu', { name: 'Actions' })).toBeTruthy();
  act(() => { fireEvent.click(screen.getByRole('menuitem', { name: /Rename/ })); });
  expect(rename).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('menu')).toBeNull();
});

it('honours defaultOpen and disabled items', () => {
  render(<Basic defaultOpen />);
  expect(screen.getByRole('menuitem', { name: 'Delete' }).getAttribute('aria-disabled')).toBe('true');
});

it('is controlled by open and reports onOpenChange', () => {
  const change = vi.fn();
  const view = render(<Basic open={false} onOpenChange={change} />);
  openMenu();
  expect(change).toHaveBeenLastCalledWith(true);
  expect(screen.queryByRole('menu')).toBeNull();
  view.rerender(<Basic open onOpenChange={change} />);
  expect(screen.getByRole('menu', { name: 'Actions' })).toBeTruthy();
});

it('closes on Escape and returns focus to the trigger', async () => {
  function Harness() {
    const [isOpen, setOpen] = useState(false);
    return <Basic open={isOpen} onOpenChange={setOpen} />;
  }
  render(<Harness />);
  const trigger = screen.getByRole('button', { name: 'Actions' });
  act(() => trigger.focus());
  openMenu();
  const menu = screen.getByRole('menu', { name: 'Actions' });
  await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true));
  act(() => { fireEvent.keyDown(document.activeElement!, { key: 'Escape' }); });
  expect(screen.queryByRole('menu')).toBeNull();
  await waitFor(() => expect(document.activeElement).toBe(trigger));
});

it('checkbox and radio items expose and report their state', () => {
  const wrap = vi.fn();
  const density = vi.fn();
  render(<Basic defaultOpen onWrap={wrap} onDensity={density} />);
  const checkbox = screen.getByRole('menuitemcheckbox', { name: 'Wrap lines' });
  expect(checkbox.getAttribute('aria-checked')).toBe('true');
  act(() => { fireEvent.click(checkbox); });
  expect(wrap).toHaveBeenLastCalledWith(false);
  const compact = screen.getByRole('menuitemradio', { name: 'Compact' });
  expect(screen.getByRole('menuitemradio', { name: 'Cozy' }).getAttribute('aria-checked')).toBe('true');
  act(() => { fireEvent.click(compact); });
  expect(density).toHaveBeenLastCalledWith('compact');
});

it('opens a submenu with ArrowRight', () => {
  render(<Basic defaultOpen />);
  const share = screen.getByRole('menuitem', { name: 'Share' });
  expect(share.getAttribute('aria-haspopup')).toBe('menu');
  act(() => { share.focus(); fireEvent.keyDown(share, { key: 'ArrowRight' }); });
  expect(screen.getByRole('menu', { name: 'Share' })).toBeTruthy();
  expect(screen.getByRole('menuitem', { name: 'Copy link' }).dataset.slot).toBe('dropdown-menu-item');
});

it('marks parts with data-slot and puts the content on the dropdown stacking layer in a portal', () => {
  const view = render(<Basic defaultOpen />);
  const content = document.querySelector('[data-slot="dropdown-menu-content"]') as HTMLElement;
  expect(view.container.contains(content)).toBe(false);
  expect(content.style.zIndex).toBe('var(--layer-dropdown)');
  const slots = [...document.querySelectorAll('[data-slot^="dropdown-menu-"]')].map(el => el.getAttribute('data-slot'));
  for (const slot of ['trigger', 'content', 'item', 'checkbox-item', 'radio-group', 'radio-item', 'indicator', 'label', 'separator', 'shortcut', 'group', 'sub-trigger'])
    expect(slots).toContain(`dropdown-menu-${slot}`);
});

it('applies slotProps and unstyled', () => {
  render(<Basic defaultOpen unstyled slotProps={{ item: { className: 'from-slot' }, content: { 'data-extra': '1' } }} />);
  const item = screen.getByRole('menuitem', { name: 'Delete' });
  expect(item.className).toContain('from-slot');
  expect(item.className).not.toContain('rounded-base');
  expect((document.querySelector('[data-slot="dropdown-menu-content"]') as HTMLElement).dataset.extra).toBe('1');
});

it('throws a named error for a part outside its root', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<DropdownMenu.Item>x</DropdownMenu.Item>)).toThrow(expect.objectContaining({ code: 'ABMEX_ORPHAN_PART' }));
});
