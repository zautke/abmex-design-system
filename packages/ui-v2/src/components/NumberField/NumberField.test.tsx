// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { NumberField } from './index';
import manifest from './NumberField.manifest.json';

afterEach(cleanup);

describe('NumberField (compound on RAC NumberField)', () => {
  it('renders every part with no provider; the steppers are ABMEX Buttons in RAC slots (CCC-7); arrows step', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <NumberField name="qty" defaultValue={2} minValue={0} onChange={onChange} isInvalid>
          <NumberField.Label>Quantity</NumberField.Label>
          <NumberField.Group>
            <NumberField.Decrement>−</NumberField.Decrement>
            <NumberField.Input />
            <NumberField.Increment>+</NumberField.Increment>
          </NumberField.Group>
          <NumberField.Description>Per order.</NumberField.Description>
          <NumberField.FieldError>Too many.</NumberField.FieldError>
        </NumberField>
      </form>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.click(screen.getByRole('button', { name: /Increase/ }));
    expect(onChange).toHaveBeenLastCalledWith(3);
    await user.click(screen.getByRole('textbox', { name: 'Quantity' }));
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith(2);
    await user.tab();
    expect(new FormData(container.querySelector('form')!).get('qty')).toBe('2');
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<NumberField.Increment>+</NumberField.Increment>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
