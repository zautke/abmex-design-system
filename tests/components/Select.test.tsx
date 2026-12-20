// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import type { Ref } from 'react';
import { Select } from '@abmex/ui';

// jsdom has no CSS.escape; React Aria's list focus uses it.
beforeAll(() => { globalThis.CSS ??= { escape: (value: string) => value } as typeof CSS; });
afterEach(cleanup);

const Box = ({ ref, ...props }: Record<string, unknown> & { ref?: Ref<HTMLDivElement> }) => <div ref={ref} data-box="" {...props} />;

const fruit = [
  <Select.Item key="a" value="apple">Apple</Select.Item>,
  <Select.Item key="p" value="pear">Pear</Select.Item>,
  <Select.Item key="f" value="fig" disabled>Fig</Select.Item>,
];

function open(trigger: HTMLElement) {
  act(() => { fireEvent.keyDown(trigger, { key: 'ArrowDown' }); fireEvent.keyUp(trigger, { key: 'ArrowDown' }); });
}

describe('Select', () => {
  it('renders a trigger named by the label with the placeholder', () => {
    const { container } = render(<Select placeholder="Pick one"><Select.Label>Fruit</Select.Label>{fruit}</Select>);
    const trigger = screen.getByRole('button', { name: /Fruit/ });
    expect(trigger.getAttribute('data-slot')).toBe('select-trigger');
    expect(trigger.textContent).toContain('Pick one');
    expect(container.querySelector('[data-slot="select"]')).not.toBeNull();
    expect(screen.getByText('Fruit').closest('[data-slot="select-label"]')).not.toBeNull();
  });

  it('shows the uncontrolled default and changes it from the keyboard', () => {
    const change = vi.fn();
    render(<Select aria-label="Fruit" defaultValue="apple" onValueChange={change}>{fruit}</Select>);
    const trigger = screen.getByRole('button');
    expect(trigger.textContent).toContain('Apple');
    open(trigger);
    const listbox = screen.getByRole('listbox');
    expect(listbox.closest('[data-slot="select-popover"]')).not.toBeNull();
    const options = screen.getAllByRole('option');
    expect(options.map(o => o.getAttribute('data-slot'))).toEqual(['select-item', 'select-item', 'select-item']);
    expect(options[2].getAttribute('aria-disabled')).toBe('true');
    act(() => { fireEvent.click(options[1]); });
    expect(change).toHaveBeenCalledWith('pear');
    expect(screen.getByRole('button').textContent).toContain('Pear');
  });

  it('is controlled with value', () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>('apple');
      return <><Select aria-label="Fruit" value={value} onValueChange={setValue}>{fruit}</Select><output>{value}</output></>;
    }
    render(<Controlled />);
    open(screen.getByRole('button'));
    act(() => { fireEvent.click(screen.getByRole('option', { name: 'Pear' })); });
    expect(screen.getByRole('status').textContent).toBe('pear');
    expect(screen.getByRole('button').textContent).toContain('Pear');
  });

  it('keeps a controlled value that the owner does not change', () => {
    render(<Select aria-label="Fruit" value="apple">{fruit}</Select>);
    open(screen.getByRole('button'));
    act(() => { fireEvent.click(screen.getByRole('option', { name: 'Pear' })); });
    expect(screen.getByRole('button').textContent).toContain('Apple');
  });

  it('reports open changes and opens when controlled open', () => {
    const openChange = vi.fn();
    const view = render(<Select aria-label="Fruit" onOpenChange={openChange}>{fruit}</Select>);
    open(screen.getByRole('button'));
    expect(openChange).toHaveBeenCalledWith(true);
    view.unmount();
    render(<Select aria-label="Fruit" open>{fruit}</Select>);
    expect(screen.getByRole('listbox')).toBeTruthy();
  });

  it('does not open while read-only or disabled', () => {
    const view = render(<Select aria-label="Fruit" readOnly defaultValue="apple">{fruit}</Select>);
    open(screen.getByRole('button'));
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(view.container.querySelector('[data-slot="select"]')!.hasAttribute('data-readonly')).toBe(true);
    view.unmount();
    render(<Select aria-label="Fruit" disabled>{fruit}</Select>);
    const trigger = screen.getByRole<HTMLButtonElement>('button');
    expect(trigger.disabled).toBe(true);
  });

  it('forwards the root ref to the trigger button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Select ref={ref} aria-label="Fruit">{fruit}</Select>);
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('forwards the root ref to a custom trigger and keeps the trigger own ref', () => {
    const root = createRef<HTMLButtonElement>();
    const own = createRef<HTMLButtonElement>();
    render(<Select ref={root} aria-label="Fruit"><Select.Trigger ref={own}>Pick</Select.Trigger>{fruit}</Select>);
    expect(root.current).toBe(screen.getByRole('button'));
    expect(own.current).toBe(screen.getByRole('button'));
  });

  it('mirrors invalid and required and links the error', () => {
    const { container } = render(
      <Select invalid required>
        <Select.Label>Fruit</Select.Label>
        {fruit}
        <Select.Error>Choose a fruit</Select.Error>
      </Select>,
    );
    const root = container.querySelector('[data-slot="select"]')!;
    expect(root.hasAttribute('data-invalid')).toBe(true);
    expect(root.hasAttribute('data-required')).toBe(true);
    expect(screen.getByText('Choose a fruit').getAttribute('data-slot')).toBe('select-error');
  });

  it('submits its value with a form through name', () => {
    const { container } = render(<form><Select aria-label="Fruit" name="fruit" defaultValue="pear">{fruit}</Select></form>);
    const data = new FormData(container.querySelector('form')!);
    expect(data.get('fruit')).toBe('pear');
  });

  it('honours as, unstyled and slotProps, and passes unstyled to its parts', () => {
    const { container } = render(
      <Select aria-label="Fruit" as={Box} unstyled defaultOpen slotProps={{ root: state => ({ title: String(state.invalid) }) }}>{fruit}</Select>,
    );
    const root = container.querySelector('[data-slot="select"]')!;
    expect(root.hasAttribute('data-box')).toBe(true);
    expect(root.getAttribute('title')).toBe('false');
    expect(root.className).toBe('');
    expect(container.querySelector('[data-slot="select-trigger"]')!.className).toBe('');
    for (const option of screen.getAllByRole('option')) expect(option.className).toBe('');
  });

  it('accepts a custom trigger', () => {
    render(<Select aria-label="Fruit" defaultValue="apple"><Select.Trigger className="mine">Choose</Select.Trigger>{fruit}</Select>);
    const trigger = screen.getByRole('button');
    expect(trigger.textContent).toBe('Choose');
    expect(trigger.className).toContain('mine');
  });

  it('throws a named error for a trigger outside its root', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Select.Trigger />)).toThrow(/Select\.Trigger.*ABMEX_ORPHAN_PART/);
    vi.restoreAllMocks();
  });
});
