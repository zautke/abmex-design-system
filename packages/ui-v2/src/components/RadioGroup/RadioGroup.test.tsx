// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Text } from '../Text';
import { RadioButton, RadioField, RadioGroup } from './index';
import manifest from './RadioGroup.manifest.json';

afterEach(cleanup);

describe('RadioGroup (compound on RAC RadioGroup)', () => {
  it('renders every part with no provider; arrows move and select; the mark mirrors RAC state; slotProps.mark merges', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <RadioGroup onChange={onChange} isInvalid>
        <RadioGroup.Label>Plan</RadioGroup.Label>
        <RadioGroup.Radio value="free">Free</RadioGroup.Radio>
        <RadioGroup.Radio value="pro" slotProps={{ mark: { className: 'mine' } }}>Pro</RadioGroup.Radio>
        <RadioGroup.Description>Change any time.</RadioGroup.Description>
        <RadioGroup.FieldError>Choose a plan.</RadioGroup.FieldError>
      </RadioGroup>,
    );
    expect(expectAnatomy(container, manifest).size).toBe(manifest.parts.length - 2); // every part but the split form's
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeTruthy();
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('pro');
    const marks = container.querySelectorAll('[data-slot="radio-group-mark"]');
    expect(marks[1]!.hasAttribute('data-selected')).toBe(true);
    expect(marks[1]!.classList).toContain('mine');
  });

  it('a Radio outside its group throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<RadioGroup.Radio value="x">x</RadioGroup.Radio>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });

  it('RadioField and RadioButton (RAC 1.23 split form): a radio with its own description; arrows select', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <RadioGroup onChange={onChange}>
        <RadioGroup.Label>Plan</RadioGroup.Label>
        <RadioGroup.Radio value="free">Free</RadioGroup.Radio>
        <RadioGroup.RadioField value="pro">
          <RadioGroup.RadioButton slotProps={{ mark: { className: 'mine' } }}>Pro</RadioGroup.RadioButton>
          <Text slot="description">Two months free.</Text>
        </RadioGroup.RadioField>
        <RadioGroup.Description>Change any time.</RadioGroup.Description>
        <RadioGroup.FieldError>Choose a plan.</RadioGroup.FieldError>
      </RadioGroup>,
    );
    const found = expectAnatomy(container, manifest);
    expect(found).toContain('radio-group-radio-field');
    expect(found).toContain('radio-group-radio-button');
    const field = container.querySelector<HTMLElement>('[data-slot="radio-group-radio-field"]')!;
    const button = container.querySelector<HTMLElement>('[data-slot="radio-group-radio-button"]')!;
    expect(field.tagName).toBe('DIV');
    expect(button.tagName).toBe('LABEL');
    const pro = screen.getByRole('radio', { name: 'Pro' });
    expect(pro.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)?.textContent)).toContain('Two months free.');
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('pro');
    const mark = button.querySelector<HTMLElement>('[data-slot="radio-group-mark"]')!;
    expect(mark.classList).toContain('mine');
    expect(mark.hasAttribute('data-selected')).toBe(true);
    expect(field.hasAttribute('data-selected')).toBe(true);
    expect(RadioField).toBe(RadioGroup.RadioField);
    expect(RadioButton).toBe(RadioGroup.RadioButton);
  });

  it('RadioButton outside a RadioField, and RadioField outside a RadioGroup, throw OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<RadioGroup aria-label="x"><RadioGroup.RadioButton>x</RadioGroup.RadioButton></RadioGroup>)).toThrow(OrphanPartError);
    expect(() => render(<RadioGroup.RadioField value="x" />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
