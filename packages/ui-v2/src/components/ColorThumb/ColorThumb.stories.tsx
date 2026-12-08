import preview from '@abmex/storybook/preview';
import { ColorArea } from '../ColorArea/ColorArea';
import { ColorThumb } from './ColorThumb';

/** ColorThumb only works inside a color control; shown in an ABMEX ColorArea. */
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorThumb',
  component: ColorThumb,
  args: { unstyled: false },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <ColorArea aria-label="Color" defaultValue="hsb(200, 60%, 70%)">
      <ColorThumb {...args} />
    </ColorArea>
  ),
});

export const Default = meta.story({});
