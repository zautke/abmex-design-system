import preview from '@abmex/storybook/preview';
import { DateField as RACDateField } from 'react-aria-components/DateField';
import { DateInput } from './DateInput';

/** DateInput inside plain RAC DateField, showing it consumes RAC context; ABMEX DateField uses it as its Input part. */
const meta = preview.meta({
  title: 'ABMEX/UI-v2/DateInput',
  component: DateInput,
  args: { unstyled: false, children: (segment) => <DateInput.Segment segment={segment} /> },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <RACDateField aria-label="Date" className="">
      <DateInput {...args} />
    </RACDateField>
  ),
});

export const Default = meta.story({});
