// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CalendarDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Calendar } from '../Calendar';
import { DateInput } from '../DateInput';
import { DatePicker } from './index';
import manifest from './DatePicker.manifest.json';

afterEach(cleanup);

describe('DatePicker (compound on RAC DatePicker)', () => {
  it('the Button opens the Popover; choosing a day in the Calendar sets the value and closes it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <I18nProvider locale="en-US">
        <DatePicker defaultValue={new CalendarDate(2026, 12, 8)} onChange={onChange} isInvalid>
          <DatePicker.Label>Due</DatePicker.Label>
          <DatePicker.Group>
            <DatePicker.Input>{(segment) => <DateInput.Segment segment={segment} />}</DatePicker.Input>
            <DatePicker.Button>▾</DatePicker.Button>
          </DatePicker.Group>
          <DatePicker.Description>Any weekday.</DatePicker.Description>
          <DatePicker.FieldError>Pick a date.</DatePicker.FieldError>
          <DatePicker.Popover>
            <DatePicker.Dialog>
              <DatePicker.Calendar>
                <Calendar.Heading />
                <Calendar.Grid>{(date) => <Calendar.Cell date={date} />}</Calendar.Grid>
              </DatePicker.Calendar>
            </DatePicker.Dialog>
          </DatePicker.Popover>
        </DatePicker>
      </I18nProvider>,
    );
    await user.click(screen.getByRole('button', { name: /Calendar|▾/ }));
    expectAnatomy(document.body, manifest, { all: true });
    await user.click(screen.getByRole('button', { name: /December 15, 2026/ }));
    expect(onChange.mock.calls.at(-1)?.[0].toString()).toBe('2026-12-15');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
