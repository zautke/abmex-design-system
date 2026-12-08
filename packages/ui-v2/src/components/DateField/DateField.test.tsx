// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from 'react-aria-components';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { DateInput } from '../DateInput';
import { DateField } from './index';
import manifest from './DateField.manifest.json';

afterEach(cleanup);

describe('DateField (compound on RAC DateField)', () => {
  it('typing into RAC segments sets the value; FormData carries it; label and description wired by RAC', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <I18nProvider locale="en-US">
        <form>
          <DateField name="due" onChange={onChange} isInvalid>
            <DateField.Label>Due</DateField.Label>
            <DateField.Input>{(segment) => <DateInput.Segment segment={segment} />}</DateField.Input>
            <DateField.Description>MM/DD/YYYY</DateField.Description>
            <DateField.FieldError>Pick a date.</DateField.FieldError>
          </DateField>
        </form>
      </I18nProvider>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.tab();
    await user.keyboard('12082026');
    expect(onChange.mock.calls.at(-1)?.[0].toString()).toBe('2026-12-08');
    expect(new FormData(container.querySelector('form')!).get('due')).toBe('2026-12-08');
    expect(screen.getByRole('group', { name: 'Due' })).toBeTruthy();
  });
});
