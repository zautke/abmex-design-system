import preview from '@abmex/storybook/preview';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { ToggleButtonGroup } from './ToggleButtonGroup';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ToggleButtonGroup',
  component: ToggleButtonGroup,
  args: {"selectionMode": "single", "orientation": "horizontal", "aria-label": "Alignment", "unstyled": false},
  argTypes: {
    className: { control: false },
    style: { control: false },
  },
  render: (args) => (
    <ToggleButtonGroup {...args} defaultSelectedKeys={['left']}>
      <ToggleButton id="left">Left</ToggleButton>
      <ToggleButton id="center">Center</ToggleButton>
      <ToggleButton id="right">Right</ToggleButton>
    </ToggleButtonGroup>
  ),
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });
