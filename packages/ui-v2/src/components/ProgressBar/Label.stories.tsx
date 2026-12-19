import preview from '@abmex/storybook/preview';
import { ProgressBarLabel } from '../../contract/__tests__/parts/ProgressBar';
import { ProgressBar } from './ProgressBar';

// ProgressBar.Label renders inside a ProgressBar's render-function children and names the bar.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ProgressBar/Label',
  component: ProgressBarLabel,
  args: { children: 'Uploading' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ProgressBar value={30} className="max-w-80">
      {({ valueText }) => (<><ProgressBar.Label {...args} /><span>{valueText}</span></>)}
    </ProgressBar>
  ),
});

export const Default = meta.story({});
