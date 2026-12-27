import preview from '@abmex/storybook/preview';
import { Button } from '../Button/Button';
import { Tooltip, TooltipTrigger } from './Tooltip';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tooltip',
  component: Tooltip,
  args: { placement: 'top', offset: 6, unstyled: false },
  argTypes: {
    placement: { control: 'select', options: ['top', 'bottom', 'start', 'end'] },
    offset: { control: { type: 'number', min: 0, max: 24 } },
    className: { control: false },
    style: { control: false },
    children: { control: false },
    render: { control: false },
  },
  render: (args) => (
    <TooltipTrigger delay={300}>
      <Button variant="ghost" aria-label="Copy link">⧉</Button>
      <Tooltip {...args}>Copy link</Tooltip>
    </TooltipTrigger>
  ),
});

export const Default = meta.story({});
export const Bottom = meta.story({ args: { placement: 'bottom' } });
