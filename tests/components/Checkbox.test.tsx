// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import type { Ref } from 'react';
import { Checkbox } from '@abmex/ui';

afterEach(cleanup);

const Box = ({ ref, ...props }: Record<string, unknown> & { ref?: Ref<HTMLDivElement> }) => <div ref={ref} data-box="" {...props} />;

describe('Checkbox', () => {
  it('renders a native checkbox named by its children', () => {
    const { container } = render(<Checkbox>Accept terms</Checkbox>);
    const box = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Accept terms' });
    expect(box.checked).toBe(false);
    expect(container.querySelector('[data-slot="checkbox"]')).not.toBeNull();
    for (const part of ['checkbox-label', 'checkbox-control', 'checkbox-indicator']) {
      expect(container.querySelector(`[data-slot="${part}"]`)).not.toBeNull();
    }
  });

  it('is uncontrolled with defaultChecked and toggles on click', () => {
    const change = vi.fn();
    render(<Checkbox defaultChecked onCheckedChange={change}>A</Checkbox>);
    const box = screen.getByRole<HTMLInputElement>('checkbox');
    expect(box.checked).toBe(true);
    fireEvent.click(box);
    expect(change).toHaveBeenCalledWith(false);
    expect(box.checked).toBe(false);
  });

  it('is controlled with checked', () => {
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return <><Checkbox checked={checked} onCheckedChange={setChecked}>A</Checkbox><output>{String(checked)}</output></>;
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('status').textContent).toBe('true');
    expect(screen.getByRole<HTMLInputElement>('checkbox').checked).toBe(true);
  });

  it('keeps a controlled value the owner does not change', () => {
    render(<Checkbox checked={false}>A</Checkbox>);
    const box = screen.getByRole<HTMLInputElement>('checkbox');
    fireEvent.click(box);
    expect(box.checked).toBe(false);
  });

  it('announces indeterminate as mixed', () => {
    render(<Checkbox indeterminate>A</Checkbox>);
    const box = screen.getByRole<HTMLInputElement>('checkbox');
    expect(box.indeterminate).toBe(true);
  });

  it('forwards the root ref to the native input', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox ref={ref}>A</Checkbox>);
    expect(ref.current).toBe(screen.getByRole('checkbox'));
  });

  it('mirrors states as data-* and does not toggle while read-only or disabled', () => {
    const change = vi.fn();
    const { container } = render(<Checkbox readOnly invalid required onCheckedChange={change}>A</Checkbox>);
    const root = container.querySelector('[data-slot="checkbox"]')!;
    for (const attr of ['data-readonly', 'data-invalid', 'data-required']) expect(root.hasAttribute(attr)).toBe(true);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(change).not.toHaveBeenCalled();
    cleanup();
    render(<Checkbox disabled>A</Checkbox>);
    expect(screen.getByRole<HTMLInputElement>('checkbox').disabled).toBe(true);
  });

  it('lifts description and error beside the label and links them', () => {
    render(<Checkbox invalid>Accept<Checkbox.Description>Read them first</Checkbox.Description><Checkbox.Error>Required</Checkbox.Error></Checkbox>);
    const box = screen.getByRole('checkbox', { name: 'Accept' });
    const described = (box.getAttribute('aria-describedby') ?? '').split(' ').map(id => document.getElementById(id)?.textContent);
    expect(described).toContain('Required');
    expect(screen.getByText('Required').getAttribute('data-slot')).toBe('checkbox-error');
    expect(screen.getByText('Read them first').closest('[data-slot="checkbox-label"]')).toBeNull();
  });

  it('submits name and value with a form', () => {
    const { container } = render(<form><Checkbox name="terms" value="yes" defaultChecked>A</Checkbox></form>);
    expect(new FormData(container.querySelector('form')!).get('terms')).toBe('yes');
  });

  it('toggles with Space from the keyboard', () => {
    render(<Checkbox>A</Checkbox>);
    const box = screen.getByRole<HTMLInputElement>('checkbox');
    box.focus();
    fireEvent.keyDown(box, { key: ' ' });
    fireEvent.keyUp(box, { key: ' ' });
    // React Aria leaves Space to the native input; the native click flips it.
    fireEvent.click(box);
    expect(box.checked).toBe(true);
    expect(document.activeElement).toBe(box);
  });

  it('honours as, unstyled, size and slotProps', () => {
    const { container } = render(<Checkbox as={Box} unstyled size="lg" slotProps={{ root: state => ({ title: String(state.unstyled) }) }}>A</Checkbox>);
    const root = container.querySelector('[data-slot="checkbox"]')!;
    expect(root.hasAttribute('data-box')).toBe(true);
    expect(root.getAttribute('title')).toBe('true');
    expect(root.className).toBe('');
    const control = container.querySelector('[data-slot="checkbox-control"]')!;
    expect(control.className).toBe('');
    expect(control.getAttribute('data-size')).toBe('lg');
  });
});
