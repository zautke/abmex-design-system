// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as entry from './index';
import { TextField } from './index';
import manifest from './TextField.manifest.json';

afterEach(cleanup);

const Single = (props: Parameters<typeof TextField>[0]) => (
  <TextField {...props}>
    <TextField.Label>Email</TextField.Label>
    <TextField.Input />
    <TextField.Description>We never share it.</TextField.Description>
    <TextField.FieldError>Enter an email address.</TextField.FieldError>
  </TextField>
);

describe('TextField (compound on RAC TextField)', () => {
  it('exports the compound and its recipe (CF-05)', () => {
    // RAC's contexts for the folder are re-exported beside the compound (OD-4); they are not parts.
    expect(Object.keys(entry).filter((name) => !name.endsWith('Context')).sort()).toEqual(['TextField', 'textFieldVariants']);
  });

  it('renders every part with no provider; union across Input and TextArea fixtures equals the manifest (CF-02, CF-27)', () => {
    const a = render(<Single isInvalid />);
    const found = expectAnatomy(a.container, manifest);
    cleanup();
    const b = render(<TextField><TextField.Label>Notes</TextField.Label><TextField.TextArea /></TextField>);
    for (const slot of expectAnatomy(b.container, manifest)) found.add(slot);
    expect(found).toEqual(new Set(manifest.parts));
  });

  it('gets label, description and error wiring from RAC contexts (CCC-7, CF-29)', () => {
    render(<Single isInvalid />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    const description = screen.getByText('We never share it.');
    expect(input.getAttribute('aria-describedby')).toContain(description.id);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(description.classList).toContain('text-fg-muted');
    expect(description.classList).toContain('abmex-Text');
    expect(description.classList).toContain('abmex-TextField-Description');
  });

  it('keyboard and validation: typing updates the value; the error part shows RAC validation', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <>
        <TextField validationBehavior="aria" validate={(v) => (v ? null : 'Required')} onChange={onChange}>
          <TextField.Label>Email</TextField.Label>
          <TextField.Input />
          <TextField.FieldError />
        </TextField>
        <button type="button">After</button>
      </>,
    );
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Email' }));
    await user.keyboard('a{Backspace}');
    expect(onChange).toHaveBeenLastCalledWith('');
    const error = screen.getByText('Required');
    expect(error.getAttribute('data-slot')).toBe('text-field-field-error');
    expect(error.classList).toContain('abmex-FieldError');
    expect(screen.getByRole('textbox').getAttribute('aria-describedby')).toContain(error.id);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('controlled value and form participation by name (CF-26)', () => {
    const { container } = render(<form><Single name="email" value="a@b.c" onChange={() => {}} /></form>);
    const data = new FormData(container.querySelector('form')!);
    expect(data.get('email')).toBe('a@b.c');
  });

  it('isDisabled reaches the input through RAC context; unstyled reaches every part', () => {
    const { container } = render(<Single isDisabled unstyled />);
    expect(screen.getByRole('textbox')).toHaveProperty('disabled', true);
    for (const el of container.querySelectorAll('[data-slot]')) {
      expect([...el.classList].every((cls) => cls.startsWith('abmex-'))).toBe(true);
    }
  });

  it('forwards refs to the wrapper and the input (CF-12)', () => {
    const root = createRef<HTMLDivElement>();
    const input = createRef<HTMLInputElement>();
    render(<TextField ref={root}><TextField.Label>Name</TextField.Label><TextField.Input ref={input} /></TextField>);
    expect(root.current?.getAttribute('data-slot')).toBe('text-field');
    expect(input.current).toBeInstanceOf(HTMLInputElement);
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const [part, element] of Object.entries({
      Label: <TextField.Label>x</TextField.Label>,
      Input: <TextField.Input />,
      TextArea: <TextField.TextArea />,
      Description: <TextField.Description>x</TextField.Description>,
      FieldError: <TextField.FieldError />,
    })) {
      expect(() => render(element)).toThrow(OrphanPartError);
      expect(() => render(element)).toThrow(`TextField.${part}`);
      cleanup();
    }
    quiet.mockRestore();
  });
});
