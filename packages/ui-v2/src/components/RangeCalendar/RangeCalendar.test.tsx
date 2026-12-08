// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CalendarDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { RangeCalendar } from './index';
import manifest from './RangeCalendar.manifest.json';

afterEach(cleanup);

describe('RangeCalendar (compound on RAC RangeCalendar)', () => {
  it('two clicks select a range through RAC; start and end cells mirror RAC state', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <I18nProvider locale="en-US">
        <RangeCalendar aria-label="Trip" defaultFocusedValue={new CalendarDate(2026, 12, 1)} onChange={onChange}>
          <RangeCalendar.Previous>‹</RangeCalendar.Previous>
          <RangeCalendar.Heading />
          <RangeCalendar.Next>›</RangeCalendar.Next>
          <RangeCalendar.MonthPicker />
          <RangeCalendar.YearPicker />
          <RangeCalendar.Grid>
            <RangeCalendar.GridHeader>{(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}</RangeCalendar.GridHeader>
            <RangeCalendar.GridBody>{(date) => <RangeCalendar.Cell date={date} />}</RangeCalendar.GridBody>
          </RangeCalendar.Grid>
        </RangeCalendar>
      </I18nProvider>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.click(screen.getByRole('button', { name: /December 3, 2026/ }));
    await user.click(screen.getByRole('button', { name: /December 6, 2026/ }));
    const range = onChange.mock.calls.at(-1)?.[0];
    expect([range.start.toString(), range.end.toString()]).toEqual(['2026-12-03', '2026-12-06']);
    expect(container.querySelector('[data-selection-start]')!.textContent).toBe('3');
  });
});
