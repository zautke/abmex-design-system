import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { DateField } from '../DateField/DateField';
import { DateInputSegment } from '../../contract/__tests__/parts/DateInput';
import { DateInput } from './DateInput';

// DateInput.Segment renders only inside a DateInput, which hands it each segment; every segment gets the controls.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DateInput/DateSegment',
  component: DateInputSegment,
  args: { onHoverChange: fn(), segment: undefined as never /* set per segment by DateInput's child function */ },
  argTypes: { className: { control: false }, style: { control: false }, segment: { control: false }, children: { control: false } },
  render: (args) => (
    <DateField aria-label="Date">
      <DateInput>{(segment) => <DateInput.Segment {...args} segment={segment} />}</DateInput>
    </DateField>
  ),
});

export const Default = meta.story({});
