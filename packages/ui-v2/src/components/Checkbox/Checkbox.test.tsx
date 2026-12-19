// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CheckboxContext } from 'react-aria-components/Checkbox';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { OrphanPartError } from '../../contract/contract';
import { FieldError } from '../FieldError';
import { Text } from '../Text';
import { Checkbox, CheckboxButton, CheckboxField } from './index';
import manifest from './Checkbox.manifest.json';

afterEach(cleanup);

const box = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-slot="checkbox-box"]')!;

describe('Checkbox (atom on RAC Checkbox)', () => {
  it('renders a labelled checkbox with no provider; the box is an internal part mirroring RAC state (CF-08)', async () => {
    const user = userEvent.setup();
    const { container } = render(<Checkbox>Remember me</Checkbox>);
    expect(expectAnatomy(container, manifest)).toEqual(new Set(['checkbox', 'checkbox-box']));
    const input = screen.getByRole('checkbox', { name: 'Remember me' });
    expect(box(container).hasAttribute('data-selected')).toBe(false);
    await user.click(screen.getByText('Remember me'));
    expect(input).toHaveProperty('checked', true);
    expect(box(container).hasAttribute('data-selected')).toBe(true);
    expect(box(container).querySelector('svg')).toBeTruthy();
  });

  it('keyboard: Tab focuses it (box shows data-focus-visible), Space toggles, Tab leaves', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<><Checkbox onChange={onChange}>Agree</Checkbox><button type="button">After</button></>);
    await user.tab();
    expect(box(container).hasAttribute('data-focus-visible')).toBe(true);
    await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(true);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('indeterminate, controlled veto, and form participation by name', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<form><Checkbox name="all" isIndeterminate isSelected={false} onChange={onChange}>All</Checkbox></form>);
    expect(box(container).hasAttribute('data-indeterminate')).toBe(true);
    await user.click(screen.getByText('All'));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('checkbox')).toHaveProperty('checked', false);
  });

  it('slotProps.box (OD-2): object or state function; className merges, other keys win', () => {
    const { container } = render(<Checkbox defaultSelected slotProps={{ box: ({ isSelected }) => ({ className: 'mine', title: isSelected ? 'on' : 'off' }) }}>A</Checkbox>);
    expect(box(container).classList).toContain('abmex-Checkbox-Box');
    expect(box(container).classList).toContain('mine');
    expect(box(container).classList).toContain('rounded-base');
    expect(box(container).getAttribute('title')).toBe('on');
  });

  it('consumes RAC CheckboxContext (CCC-7)', () => {
    render(<CheckboxContext.Provider value={{ isDisabled: true }}><Checkbox>Ctx</Checkbox></CheckboxContext.Provider>);
    expect(screen.getByRole('checkbox')).toHaveProperty('disabled', true);
  });

  it('Field and Button (RAC CheckboxField, CheckboxButton): the split form wires a description and an error to the input', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <>
        <Checkbox>Single</Checkbox>
        <Checkbox.Field isInvalid onChange={onChange}>
          <Checkbox.Button slotProps={{ box: { className: 'mine' } }}>Terms</Checkbox.Button>
          <Text slot="description">Read them first.</Text>
          <FieldError>Accept to continue.</FieldError>
        </Checkbox.Field>
      </>,
    );
    expectAnatomy(container, manifest, { all: true });
    const field = container.querySelector<HTMLElement>('[data-slot="checkbox-field"]')!;
    const button = container.querySelector<HTMLElement>('[data-slot="checkbox-button"]')!;
    expect(field.tagName).toBe('DIV');
    expect(button.tagName).toBe('LABEL');
    expect(button.classList).toContain('disabled:opacity-disabled');
    const input = screen.getByRole('checkbox', { name: 'Terms' });
    const described = input.getAttribute('aria-describedby')!.split(' ').map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(expect.arrayContaining(['Read them first.', 'Accept to continue.']));
    const fieldBox = button.querySelector<HTMLElement>('[data-slot="checkbox-box"]')!;
    expect(fieldBox.classList).toContain('mine');
    expect(fieldBox.hasAttribute('data-invalid')).toBe(true);
    await user.click(screen.getByText('Terms'));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(field.hasAttribute('data-selected')).toBe(true);
    expect(fieldBox.hasAttribute('data-selected')).toBe(true);
  });

  it('Field: unstyled reaches its Button; the named exports are the dot parts', () => {
    const { container } = render(<Checkbox.Field unstyled className="mine"><Checkbox.Button>A</Checkbox.Button></Checkbox.Field>);
    expect(container.querySelector('[data-slot="checkbox-field"]')!.getAttribute('class')).toBe('abmex-Checkbox-Field mine');
    expect(container.querySelector('[data-slot="checkbox-button"]')!.getAttribute('class')).toBe('abmex-Checkbox-Button');
    expect(container.querySelector('[data-slot="checkbox-box"]')!.getAttribute('class')).toBe('abmex-Checkbox-Box');
    expect(CheckboxField).toBe(Checkbox.Field);
    expect(CheckboxButton).toBe(Checkbox.Button);
  });

  it('Button outside a Field throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Checkbox.Button>x</Checkbox.Button>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
