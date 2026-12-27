import preview from '@abmex/storybook/preview';
import { ToggleButton } from './ToggleButton';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ToggleButton',
  component: ToggleButton,
  args: {"children": "Bold", "variant": "outline", "size": "md", "isDisabled": false, "unstyled": false},
  argTypes: {
    variant: { control: 'inline-radio', options: ["solid", "outline", "ghost"] },
    size: { control: 'inline-radio', options: ["sm", "md", "lg"] },
    className: { control: false },
    style: { control: false },
  },
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });
