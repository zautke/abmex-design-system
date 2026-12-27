import preview from '@abmex/storybook/preview';
import { MeterLabel } from '../../contract/__tests__/parts/Meter';
import { Meter } from './Meter';

// Meter.Label renders inside a Meter's render-function children and names the meter.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Meter/Label',
  component: MeterLabel,
  args: { children: 'Storage used' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <Meter value={64} className="max-w-80">
      {({ valueText }) => (<><Meter.Label {...args} /><span>{valueText}</span></>)}
    </Meter>
  ),
});

export const Default = meta.story({});
