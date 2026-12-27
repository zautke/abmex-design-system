import preview from '@abmex/storybook/preview';
import { WrapGlyph } from '../Glyph/Glyph';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip';
import { ToggleButton } from './ToggleButton';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ToggleButton',
  component: ToggleButton,
  args: {"children": "Bold", "variant": "outline", "size": "md", "iconOnly": false, "isDisabled": false, "unstyled": false},
  argTypes: {
    variant: { control: 'inline-radio', options: ["solid", "outline", "ghost"] },
    size: { control: 'inline-radio', options: ["sm", "md", "lg"] },
    className: { control: false },
    style: { control: false },
  },
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });

/** An icon alone: `aria-label` names the button, and the tooltip says the same to those who see it. */
export const IconOnly = meta.story({
  args: { iconOnly: true, 'aria-label': 'Wrap long lines', children: <WrapGlyph />, defaultSelected: true },
  render: (args) => (
    <TooltipTrigger>
      <ToggleButton {...args} />
      <Tooltip>{args['aria-label']}</Tooltip>
    </TooltipTrigger>
  ),
});
