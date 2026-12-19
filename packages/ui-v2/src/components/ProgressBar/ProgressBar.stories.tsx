import preview from '@abmex/storybook/preview';
import { ProgressBar } from './ProgressBar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ProgressBar',
  component: ProgressBar,
  args: { value: 30, isIndeterminate: false, unstyled: false },
  argTypes: { value: { control: { type: 'range', min: 0, max: 100 } }, slotProps: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <ProgressBar {...args} className="max-w-80">
      {({ valueText }) => (<><ProgressBar.Label>Uploading</ProgressBar.Label><span>{valueText}</span></>)}
    </ProgressBar>
  ),
});

export const Default = meta.story({});
export const Indeterminate = meta.story({ args: { isIndeterminate: true } });
