// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CalendarDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { DateInput } from '../DateInput';
import { RangeCalendar } from '../RangeCalendar';
import { DateRangePicker } from './index';
import manifest from './DateRangePicker.manifest.json';

afterEach(cleanup);

describe('DateRangePicker (compound on RAC DateRangePicker)', () => {
  it('Start and End DateInputs sit in RAC slots; the RangeCalendar picks a range', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <I18nProvider locale="en-US">
        <DateRangePicker defaultValue={{ start: new CalendarDate(2026, 12, 1), end: new CalendarDate(2026, 12, 2) }} onChange={onChange} isInvalid>
          <DateRangePicker.Label>Trip</DateRangePicker.Label>
          <DateRangePicker.Group>
            <DateRangePicker.Start>{(segment) => <DateInput.Segment segment={segment} />}</DateRangePicker.Start>
            <span aria-hidden="true">–</span>
            <DateRangePicker.End>{(segment) => <DateInput.Segment segment={segment} />}</DateRangePicker.End>
            <DateRangePicker.Button>▾</DateRangePicker.Button>
          </DateRangePicker.Group>
          <DateRangePicker.Description>Up to two weeks.</DateRangePicker.Description>
          <DateRangePicker.FieldError>Too long.</DateRangePicker.FieldError>
          <DateRangePicker.Popover>
            <DateRangePicker.Dialog>
              <DateRangePicker.RangeCalendar>
                <RangeCalendar.Grid>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.Grid>
              </DateRangePicker.RangeCalendar>
            </DateRangePicker.Dialog>
          </DateRangePicker.Popover>
        </DateRangePicker>
      </I18nProvider>,
    );
    await user.click(screen.getByRole('button', { name: /Calendar|▾/ }));
    expectAnatomy(document.body, manifest, { all: true });
    await user.click(screen.getByRole('button', { name: /December 10, 2026/ }));
    await user.click(screen.getByRole('button', { name: /December 12, 2026/ }));
    const range = onChange.mock.calls.at(-1)?.[0];
    expect([range.start.toString(), range.end.toString()]).toEqual(['2026-12-10', '2026-12-12']);
  });
});
