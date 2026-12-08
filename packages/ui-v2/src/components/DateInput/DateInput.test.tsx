// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { CalendarDate } from '@internationalized/date';
import { DateField as RACDateField, I18nProvider } from 'react-aria-components';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { DateInput } from './index';
import manifest from './DateInput.manifest.json';

afterEach(cleanup);

describe('DateInput (atom with a part on RAC DateInput)', () => {
  it('inside plain RAC DateField it renders RAC segments as ABMEX Segment parts (CCC-7)', () => {
    const { container } = render(
      <I18nProvider locale="en-US">
        <RACDateField aria-label="Day" className="" defaultValue={new CalendarDate(2026, 12, 8)}>
          <DateInput>{(segment) => <DateInput.Segment segment={segment} />}</DateInput>
        </RACDateField>
      </I18nProvider>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect([...container.querySelectorAll('[data-slot="date-input-segment"]')].map((s) => s.textContent).join('')).toBe('12/8/2026');
  });

  it('a Segment outside its DateInput throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<DateInput.Segment segment={{ type: 'literal', text: '/', isPlaceholder: false, isEditable: false } as never} />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
