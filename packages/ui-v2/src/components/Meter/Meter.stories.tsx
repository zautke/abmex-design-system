import preview from '@abmex/storybook/preview';
import { Meter } from './Meter';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Meter',
  component: Meter,
  args: { value: 64, minValue: 0, maxValue: 100, unstyled: false },
  argTypes: { value: { control: { type: 'range', min: 0, max: 100 } }, slotProps: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Meter {...args} className="max-w-80">
      {({ valueText }) => (<><Meter.Label>Storage used</Meter.Label><span>{valueText}</span></>)}
    </Meter>
  ),
});

export const Default = meta.story({});
