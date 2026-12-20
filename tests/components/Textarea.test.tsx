// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { Ref } from 'react';
import { createRef, useState } from 'react';
import { Textarea } from '@abmex/ui';

afterEach(cleanup);

const Box = ({ ref, ...props }: Record<string, unknown> & { ref?: Ref<HTMLDivElement> }) => <div ref={ref} data-box="" {...props} />;

describe('Textarea', () => {
  it('submits the consumer name with the native form', () => {
    const { container } = render(<form><Textarea aria-label="Notes" name="field" defaultValue="x" /></form>);
    const data = new FormData(container.querySelector('form')!);
    expect(data.get('field')).toBe('x');
  });

  it('renders a native textarea with three rows by default', () => {
    const { container } = render(<Textarea aria-label="Notes" placeholder="Write" />);
    const area = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Notes' });
    expect(area.tagName).toBe('TEXTAREA');
    expect(area.rows).toBe(3);
    expect(area.placeholder).toBe('Write');
    expect(area.getAttribute('data-slot')).toBe('textarea-control');
    expect(container.querySelector('[data-slot="textarea"]')).not.toBeNull();
  });

  it('takes rows from the root', () => {
    render(<Textarea aria-label="Notes" rows={6} />);
    expect(screen.getByRole<HTMLTextAreaElement>('textbox').rows).toBe(6);
  });

  it('is uncontrolled with defaultValue', () => {
    const change = vi.fn();
    render(<Textarea aria-label="Notes" defaultValue="one" onValueChange={change} />);
    const area = screen.getByRole<HTMLTextAreaElement>('textbox');
    fireEvent.change(area, { target: { value: 'one\ntwo' } });
    expect(change).toHaveBeenCalledWith('one\ntwo');
    expect(area.value).toBe('one\ntwo');
  });

  it('is controlled with value', () => {
    function Controlled() {
      const [value, setValue] = useState('');
      return <Textarea aria-label="Notes" value={value} onValueChange={next => setValue(next.slice(0, 3))} />;
    }
    render(<Controlled />);
    const area = screen.getByRole<HTMLTextAreaElement>('textbox');
    fireEvent.change(area, { target: { value: 'abcdef' } });
    expect(area.value).toBe('abc');
  });

  it('forwards the root ref to the native textarea', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} aria-label="Notes" />);
    expect(ref.current).toBe(screen.getByRole('textbox'));
  });

  it('associates label, description and error', () => {
    render(
      <Textarea invalid>
        <Textarea.Label>Bio</Textarea.Label>
        <Textarea.Control />
        <Textarea.Description>Shown publicly</Textarea.Description>
        <Textarea.Error>Too long</Textarea.Error>
      </Textarea>,
    );
    const area = screen.getByLabelText('Bio');
    expect(area.tagName).toBe('TEXTAREA');
    expect(area.getAttribute('aria-invalid')).toBe('true');
    const described = (area.getAttribute('aria-describedby') ?? '').split(' ').map(id => document.getElementById(id)?.textContent);
    expect(described).toContain('Too long');
    expect(screen.getByText('Bio').getAttribute('data-slot')).toBe('textarea-label');
  });

  it('mirrors states as data-* and honours unstyled and slotProps', () => {
    const { container } = render(
      <Textarea aria-label="Notes" disabled readOnly invalid required unstyled slotProps={{ root: state => ({ 'aria-busy': state.readOnly }) }} />,
    );
    const root = container.querySelector('[data-slot="textarea"]')!;
    for (const attr of ['data-disabled', 'data-readonly', 'data-invalid', 'data-required']) expect(root.hasAttribute(attr)).toBe(true);
    expect(root.getAttribute('aria-busy')).toBe('true');
    expect(root.className).toBe('');
    expect(screen.getByRole('textbox').className).toBe('');
  });

  it('renders the root through an as component that keeps the element', () => {
    const { container } = render(<Textarea aria-label="Notes" as={Box} />);
    expect(container.querySelector('[data-slot="textarea"]')!.hasAttribute('data-box')).toBe(true);
  });

  it('throws a named error for a part outside its root', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Textarea.Control />)).toThrow(/Textarea\.Control.*ABMEX_ORPHAN_PART/);
    vi.restoreAllMocks();
  });
});
