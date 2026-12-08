// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { RadioGroup } from './index';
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
    expectAnatomy(container, manifest, { all: true });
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
});
