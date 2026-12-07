// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import type { Ref } from 'react';
import { Switch } from '@abmex/ui';

afterEach(cleanup);

const Box = ({ ref, ...props }: Record<string, unknown> & { ref?: Ref<HTMLDivElement> }) => <div ref={ref} data-box="" {...props} />;

describe('Switch', () => {
  it('renders a switch named by its children', () => {
    const { container } = render(<Switch>Wi-Fi</Switch>);
    const toggle = screen.getByRole<HTMLInputElement>('switch', { name: 'Wi-Fi' });
    expect(toggle.checked).toBe(false);
    for (const part of ['switch', 'switch-label', 'switch-control', 'switch-thumb']) {
      expect(container.querySelector(`[data-slot="${part}"]`)).not.toBeNull();
    }
  });

  it('is uncontrolled with defaultChecked', () => {
    const change = vi.fn();
    render(<Switch defaultChecked onCheckedChange={change}>A</Switch>);
    const toggle = screen.getByRole<HTMLInputElement>('switch');
    expect(toggle.checked).toBe(true);
    fireEvent.click(toggle);
    expect(change).toHaveBeenCalledWith(false);
    expect(toggle.checked).toBe(false);
  });

  it('is controlled with checked', () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return <><Switch checked={on} onCheckedChange={setOn}>A</Switch><output>{String(on)}</output></>;
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole('switch'));
    expect(screen.getByRole('status').textContent).toBe('true');
  });

  it('forwards the root ref to the native input', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Switch ref={ref}>A</Switch>);
    expect(ref.current).toBe(screen.getByRole('switch'));
  });

  it('mirrors states and does not toggle while read-only', () => {
    const change = vi.fn();
    const { container } = render(<Switch readOnly invalid required disabled onCheckedChange={change}>A</Switch>);
    const root = container.querySelector('[data-slot="switch"]')!;
    for (const attr of ['data-disabled', 'data-readonly', 'data-invalid', 'data-required']) expect(root.hasAttribute(attr)).toBe(true);
    fireEvent.click(screen.getByRole('switch'));
    expect(change).not.toHaveBeenCalled();
  });

  it('links its description', () => {
    render(<Switch>Sync<Switch.Description>Uses mobile data</Switch.Description></Switch>);
    const toggle = screen.getByRole('switch', { name: 'Sync' });
    const described = (toggle.getAttribute('aria-describedby') ?? '').split(' ').map(id => document.getElementById(id)?.textContent);
    expect(described).toContain('Uses mobile data');
    expect(screen.getByText('Uses mobile data').getAttribute('data-slot')).toBe('switch-description');
  });

  it('takes an aria-label when it has no children', () => {
    render(<Switch aria-label="Dark mode" />);
    expect(screen.getByRole('switch', { name: 'Dark mode' })).toBeTruthy();
  });

  it('honours as, unstyled, size and slotProps', () => {
    const { container } = render(<Switch as={Box} unstyled size="sm" slotProps={{ root: { title: 'x' } }}>A</Switch>);
    const root = container.querySelector('[data-slot="switch"]')!;
    expect(root.hasAttribute('data-box')).toBe(true);
    expect(root.getAttribute('title')).toBe('x');
    expect(root.className).toBe('');
    expect(container.querySelector('[data-slot="switch-control"]')!.getAttribute('data-size')).toBe('sm');
    expect(container.querySelector('[data-slot="switch-thumb"]')!.className).toBe('');
  });
});
