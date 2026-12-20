// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { Ref } from 'react';
import { createRef, forwardRef, useState } from 'react';
import { Input } from '@abmex/ui';

afterEach(cleanup);

const Box = ({ ref, ...props }: Record<string, unknown> & { ref?: Ref<HTMLDivElement> }) => <div ref={ref} data-box="" {...props} />;

describe('Input', () => {
  it('submits the consumer name with the native form', () => {
    const { container } = render(<form><Input aria-label="Name" name="field" defaultValue="x" /></form>);
    const data = new FormData(container.querySelector('form')!);
    expect(data.get('field')).toBe('x');
  });

  it('renders a bare control that takes the root aria-label', () => {
    const { container } = render(<Input aria-label="Search" placeholder="Find" />);
    const input = screen.getByRole('textbox', { name: 'Search' });
    expect(input.getAttribute('placeholder')).toBe('Find');
    expect(container.querySelector('[data-slot="input"]')).not.toBeNull();
    expect(input.getAttribute('data-slot')).toBe('input-control');
  });

  it('is uncontrolled with defaultValue and reports changes', () => {
    const change = vi.fn();
    render(<Input aria-label="Name" defaultValue="a" onValueChange={change} />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    expect(input.value).toBe('a');
    fireEvent.change(input, { target: { value: 'ab' } });
    expect(change).toHaveBeenCalledWith('ab');
    expect(input.value).toBe('ab');
  });

  it('is controlled with value', () => {
    function Controlled() {
      const [value, setValue] = useState('x');
      return <><Input aria-label="Name" value={value} onValueChange={next => setValue(next.toUpperCase())} /><output>{value}</output></>;
    }
    render(<Controlled />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    fireEvent.change(input, { target: { value: 'xy' } });
    expect(input.value).toBe('XY');
    expect(screen.getByRole('status').textContent).toBe('XY');
  });

  it('ignores input when controlled and the value does not change', () => {
    render(<Input aria-label="Name" value="fixed" />);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    fireEvent.change(input, { target: { value: 'other' } });
    expect(input.value).toBe('fixed');
  });

  it('forwards the root ref and a part ref to the native input', () => {
    const root = createRef<HTMLInputElement>();
    const part = createRef<HTMLInputElement>();
    render(<Input ref={root} aria-label="A"><Input.Control ref={part} /></Input>);
    const input = screen.getByRole('textbox');
    expect(root.current).toBe(input);
    expect(part.current).toBe(input);
  });

  it('associates label, description and error with the control', () => {
    render(
      <Input invalid required>
        <Input.Label>Email</Input.Label>
        <Input.Control />
        <Input.Description>Work address</Input.Description>
        <Input.Error>Enter an email</Input.Error>
      </Input>,
    );
    const input = screen.getByLabelText(/Email/);
    expect(input.tagName).toBe('INPUT');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.hasAttribute('required') || input.getAttribute('aria-required') === 'true').toBe(true);
    const described = (input.getAttribute('aria-describedby') ?? '').split(' ').map(id => document.getElementById(id)?.textContent);
    expect(described).toContain('Enter an email');
    expect(screen.getByText('Email').closest('[data-slot]')?.getAttribute('data-slot')).toBe('input-label');
    expect(screen.getByText('Enter an email').getAttribute('data-slot')).toBe('input-error');
  });

  it('hides the error part while valid and links the description', () => {
    render(<Input><Input.Label>Name</Input.Label><Input.Control /><Input.Description>Full name</Input.Description><Input.Error>Bad</Input.Error></Input>);
    expect(screen.queryByText('Bad')).toBeNull();
    const input = screen.getByLabelText('Name');
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids.map(id => document.getElementById(id)?.textContent)).toContain('Full name');
    expect(screen.getByText('Full name').getAttribute('data-slot')).toBe('input-description');
  });

  it('mirrors disabled, read-only, invalid and required as data-* on the root', () => {
    const { container } = render(<Input aria-label="A" disabled readOnly invalid required />);
    const root = container.querySelector('[data-slot="input"]')!;
    for (const attr of ['data-disabled', 'data-readonly', 'data-invalid', 'data-required']) expect(root.hasAttribute(attr)).toBe(true);
    const input = screen.getByRole<HTMLInputElement>('textbox');
    expect(input.disabled).toBe(true);
    expect(input.readOnly).toBe(true);
  });

  it('renders prefix and suffix around the control in a group', () => {
    const { container } = render(
      <Input aria-label="Amount">
        <Input.Group><Input.Prefix>$</Input.Prefix><Input.Control /><Input.Suffix>USD</Input.Suffix></Input.Group>
      </Input>,
    );
    const group = container.querySelector('[data-slot="input-group"]')!;
    expect(group.querySelector('[data-slot="input-prefix"]')?.textContent).toBe('$');
    expect(group.querySelector('[data-slot="input-suffix"]')?.textContent).toBe('USD');
    expect(group.contains(screen.getByRole('textbox', { name: 'Amount' }))).toBe(true);
  });

  it('honours as, unstyled and slotProps on the root', () => {
    const { container } = render(
      <Input aria-label="A" as={Box} disabled className="mine" slotProps={{ root: state => ({ title: state.disabled ? 'off' : 'on' }) }} />,
    );
    const root = container.querySelector('[data-slot="input"]')!;
    expect(root.hasAttribute('data-box')).toBe(true);
    expect(root.getAttribute('title')).toBe('off');
    expect(root.className).toContain('mine');
    expect(root.className).toContain('opacity-disabled');
    const bare = render(<Input aria-label="B" unstyled className="only" />).container.querySelector('[data-slot="input"]')!;
    expect(bare.className).toBe('only');
    expect(bare.querySelector('input')!.className).toBe('');
  });

  it('replaces the root through slots.root', () => {
    const Root = forwardRef<HTMLDivElement, { as?: string } & Record<string, unknown>>(({ as: _as, ...props }, ref) => <div ref={ref} data-replaced="" {...props} />);
    const { container } = render(<Input aria-label="A" slots={{ root: Root }} />);
    expect(container.querySelector('[data-slot="input"]')?.hasAttribute('data-replaced')).toBe(true);
  });

  it('throws a named error for a part outside its root', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Input.Control />)).toThrow(/ABMEX_ORPHAN_PART/);
    expect(() => render(<Input.Prefix />)).toThrow(/Input\.Prefix/);
    vi.restoreAllMocks();
  });

  it('is reached by Tab', () => {
    render(<><button>before</button><Input aria-label="A" /></>);
    const input = screen.getByRole('textbox');
    expect(input.tabIndex).toBe(0);
  });
});
