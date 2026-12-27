import preview from '@abmex/storybook/preview';
import { OverlayArrow } from '../../contract/__tests__/parts/Tooltip';
import { Button } from '../Button/Button';
import { Tooltip, TooltipTrigger } from './Tooltip';

// Tooltip.Arrow is the Tooltip's first child; hover or focus the button to see it. The Tooltip's offset makes room for it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tooltip/OverlayArrow',
  component: OverlayArrow,
  args: { className: '' },
  argTypes: { className: { control: 'text' }, style: { control: false }, children: { control: false }, render: { control: false } },
});

export const Top = meta.story({
  render: (args) => (
    <TooltipTrigger>
      <Button variant="ghost" aria-label="Copy link">⧉</Button>
      <Tooltip placement="top" offset={8}>
        <Tooltip.Arrow {...args} />
        Copy link
      </Tooltip>
    </TooltipTrigger>
  ),
});
export const Bottom = meta.story({
  render: (args) => (
    <TooltipTrigger>
      <Button variant="ghost" aria-label="Copy link">⧉</Button>
      <Tooltip placement="bottom" offset={8}>
        <Tooltip.Arrow {...args} />
        Copy link
      </Tooltip>
    </TooltipTrigger>
  ),
});
export const End = meta.story({
  render: (args) => (
    <TooltipTrigger>
      <Button variant="ghost" aria-label="Copy link">⧉</Button>
      <Tooltip placement="end" offset={8}>
        <Tooltip.Arrow {...args} />
        Copy link
      </Tooltip>
    </TooltipTrigger>
  ),
});
