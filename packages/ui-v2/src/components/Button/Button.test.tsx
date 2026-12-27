// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { ButtonContext } from 'react-aria-components/Button';
import { ComponentDefaultsProvider } from '../../contract/contract';
import { Button, buttonVariants } from './index';
import manifest from './Button.manifest.json';

afterEach(cleanup);

describe('Button (atom on RAC Button)', () => {
  it('renders with no provider: one <button> carrying every manifest part (CF-27, CF-02)', () => {
    const { container } = render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('type')).toBe('button');
    const slots = [...container.querySelectorAll('[data-slot]')].map((n) => n.getAttribute('data-slot'));
    expect(slots).toEqual(manifest.parts);
  });

  it('applies token defaults, and the consumer className wins a Tailwind conflict (CF-07)', () => {
    render(<><Button>A</Button><Button className="bg-surface">B</Button></>);
    expect(screen.getByRole('button', { name: 'A' }).classList).toContain('bg-primary');
    const b = screen.getByRole('button', { name: 'B' }).classList;
    expect(b).toContain('bg-surface');
    expect(b).not.toContain('bg-primary');
  });

  it('takes RAC className and style functions with RAC render values', () => {
    render(<Button isDisabled className={({ isDisabled }) => (isDisabled ? 'is-off' : 'is-on')} style={({ isDisabled }) => ({ opacity: isDisabled ? 0 : 1 })}>A</Button>);
    const button = screen.getByRole('button');
    expect(button.className).toContain('is-off');
    expect(button.style.opacity).toBe('0');
  });

  it('unstyled drops ABMEX token classes, keeps identity, data-slot, state and consumer classes', () => {
    render(<><Button unstyled isDisabled>A</Button><Button unstyled className="mine">B</Button></>);
    const a = screen.getByRole('button', { name: 'A' });
    expect(a.getAttribute('class')).toBe('abmex-Button');
    expect(a.getAttribute('data-slot')).toBe('button');
    expect(a.hasAttribute('data-disabled')).toBe(true);
    expect(screen.getByRole('button', { name: 'B' }).getAttribute('class')).toBe('abmex-Button mine');
  });

  it('always carries abmex-Button and never react-aria-Button, even when a className function ignores defaultClassName (OD-6)', () => {
    render(<><Button>A</Button><Button className={() => 'only-mine'}>B</Button></>);
    for (const name of ['A', 'B']) {
      const button = screen.getByRole('button', { name });
      expect(button.classList).toContain('abmex-Button');
      expect(button.className).not.toMatch(/react-aria-/);
    }
    expect(screen.getByRole('button', { name: 'B' }).classList).toContain('only-mine');
  });

  it('buttonVariants puts the Button look on another element, without behaviour or identity (OD-1)', () => {
    render(<a href="/docs" className={buttonVariants({ variant: 'outline', size: 'sm' })}>Docs</a>);
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link.classList).toContain('border-border');
    expect(link.classList).toContain('h-7');
    expect(link.classList).not.toContain('abmex-Button');
  });

  it('variant danger paints with the danger tokens', () => {
    render(<Button variant="danger">Stop</Button>);
    const { classList } = screen.getByRole('button', { name: 'Stop' });
    expect(classList).toContain('bg-danger');
    expect(classList).toContain('text-danger-fg');
  });

  it('passes RAC props through: onPress fires, isDisabled blocks it and sets disabled + data-disabled (CF-08)', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<><Button onPress={onPress}>On</Button><Button isDisabled onPress={onPress}>Off</Button></>);
    await user.click(screen.getByRole('button', { name: 'On' }));
    await user.click(screen.getByRole('button', { name: 'Off' }));
    expect(onPress).toHaveBeenCalledTimes(1);
    const off = screen.getByRole('button', { name: 'Off' });
    expect(off).toHaveProperty('disabled', true);
    expect(off.hasAttribute('data-disabled')).toBe(true);
  });

  it('keyboard: Tab focuses it, Enter and Space press it, Tab leaves it', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<><Button onPress={onPress}>First</Button><Button>Next</Button></>);
    await user.tab();
    const first = screen.getByRole('button', { name: 'First' });
    expect(document.activeElement).toBe(first);
    expect(first.hasAttribute('data-focus-visible')).toBe(true);
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onPress).toHaveBeenCalledTimes(2);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Next' }));
  });

  it('forwards ref to the <button> (CF-12)', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>A</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('RAC render replaces the element and keeps data-slot and ABMEX classes (CF-11 on RAC)', () => {
    render(<Button render={(domProps) => <button {...domProps} data-custom="yes" />}>A</Button>);
    const button = screen.getByRole('button');
    expect(button.getAttribute('data-custom')).toBe('yes');
    expect(button.getAttribute('data-slot')).toBe('button');
    expect(button.className).toContain('bg-primary');
  });

  it('consumes RAC ButtonContext slots, so a RAC compound can use it as a part', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(
      <ButtonContext.Provider value={{ slots: { increment: { onPress, 'aria-label': 'Increase' } } }}>
        <Button slot="increment">+</Button>
      </ButtonContext.Provider>,
    );
    await user.click(screen.getByRole('button', { name: 'Increase' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('ComponentDefaultsProvider sets ABMEX-owned props; nested providers and the instance override it', () => {
    render(
      <ComponentDefaultsProvider defaults={{ Button: { variant: 'outline', size: 'lg' } }}>
        <Button>Outer</Button>
        <ComponentDefaultsProvider defaults={{ Button: { size: 'sm' } }}>
          <Button>Inner</Button>
          <Button variant="ghost" size={undefined}>Instance</Button>
        </ComponentDefaultsProvider>
      </ComponentDefaultsProvider>,
    );
    const outer = screen.getByRole('button', { name: 'Outer' }).className;
    expect(outer).toContain('border-border');
    expect(outer).toContain('h-10');
    const inner = screen.getByRole('button', { name: 'Inner' }).className;
    expect(inner).toContain('border-border');
    expect(inner).toContain('h-7');
    const instance = screen.getByRole('button', { name: 'Instance' }).className;
    expect(instance).not.toContain('border-border');
    expect(instance).toContain('h-7');
  });
});
