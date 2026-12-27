// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { InputContext } from 'react-aria-components/Input';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Input } from './index';
import manifest from './Input.manifest.json';

afterEach(cleanup);

describe('Input (atom on RAC Input)', () => {
  it('renders with no provider and carries its identity and tokens', () => {
    const { container } = render(<Input aria-label="Name" />);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('textbox', { name: 'Name' }).classList).toContain('border-border');
  });

  it('keyboard: Tab focuses it (data-focused), typing reaches onChange, Tab leaves', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<><Input aria-label="Name" onChange={onChange} /><button type="button">After</button></>);
    await user.tab();
    const input = screen.getByRole('textbox');
    expect(input.hasAttribute('data-focused')).toBe(true);
    await user.keyboard('ab');
    expect(onChange).toHaveBeenCalledTimes(2);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('consumes RAC InputContext (CCC-7), forwards ref, takes RAC className functions', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <InputContext.Provider value={{ 'aria-label': 'From context', disabled: true }}>
        <Input ref={ref} className={({ isDisabled }) => (isDisabled ? 'off' : 'on')} />
      </InputContext.Provider>,
    );
    expect(screen.getByRole('textbox', { name: 'From context' })).toBe(ref.current);
    expect(ref.current?.classList).toContain('off');
    expect(ref.current?.classList).toContain('abmex-Input');
  });
});
