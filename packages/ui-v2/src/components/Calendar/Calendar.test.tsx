// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CalendarDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Calendar } from './index';
import manifest from './Calendar.manifest.json';

afterEach(cleanup);

export const CalendarFixture = ({ C = Calendar, ...props }: { C?: typeof Calendar } & Record<string, unknown>) => (
  <C aria-label="Date" {...props}>
    <header style={{ display: 'flex' }}>
      <C.Previous>‹</C.Previous>
      <C.Heading />
      <C.Next>›</C.Next>
    </header>
    <C.MonthPicker />
    <C.YearPicker />
    <C.Grid>
      <C.GridHeader>{(day: string) => <C.HeaderCell>{day}</C.HeaderCell>}</C.GridHeader>
      <C.GridBody>{(date: CalendarDate) => <C.Cell date={date} />}</C.GridBody>
    </C.Grid>
  </C>
);

describe('Calendar (compound on RAC Calendar)', () => {
  it('renders every part; RAC grid; arrows move focus; Enter selects; Next changes month (ABMEX Button in slot "next")', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <I18nProvider locale="en-US">
        <CalendarFixture defaultFocusedValue={new CalendarDate(2026, 12, 8)} onChange={onChange} />
      </I18nProvider>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('heading').textContent).toContain('December 2026');
    // RAC also renders visually hidden Previous/Next buttons for screen readers; ours are the parts.
    await user.click(container.querySelector<HTMLElement>('[data-slot="calendar-next"]')!);
    expect(screen.getByRole('heading').textContent).toContain('January 2027');
    await user.click(container.querySelector<HTMLElement>('[data-slot="calendar-previous"]')!);
    await user.click(screen.getByRole('button', { name: /December 8, 2026/ }));
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onChange.mock.calls.at(-1)?.[0].toString()).toBe('2026-12-09');
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Calendar.Next>›</Calendar.Next>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});

describe('Calendar month and year pickers', () => {
  it('the default MonthPicker is an ABMEX Select driven by RAC: choosing a month moves the calendar', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <I18nProvider locale="en-US">
        <CalendarFixture defaultFocusedValue={new CalendarDate(2026, 12, 8)} />
      </I18nProvider>,
    );
    const monthTrigger = container.querySelector<HTMLElement>('[data-slot="calendar-month-picker"] button')!;
    await user.click(monthTrigger);
    await user.click(screen.getByRole('option', { name: 'Mar' }));
    expect(screen.getByRole('heading').textContent).toContain('March 2026');
  });
});
