// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Time } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { DateInput } from '../DateInput';
import { TimeField } from './index';
import manifest from './TimeField.manifest.json';

afterEach(cleanup);

describe('TimeField (compound on RAC TimeField)', () => {
  it('ArrowUp on the focused hour segment steps the time through RAC', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <I18nProvider locale="en-GB">
        <TimeField defaultValue={new Time(9, 30)} onChange={onChange} isInvalid>
          <TimeField.Label>Start</TimeField.Label>
          <TimeField.Input>{(segment) => <DateInput.Segment segment={segment} />}</TimeField.Input>
          <TimeField.Description>24-hour clock.</TimeField.Description>
          <TimeField.FieldError>Too early.</TimeField.FieldError>
        </TimeField>
      </I18nProvider>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.tab();
    await user.keyboard('{ArrowUp}');
    expect(onChange.mock.calls.at(-1)?.[0].toString()).toBe('10:30:00');
  });
});
