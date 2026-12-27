import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { TooltipTrigger as TooltipTriggerDocs } from '../../contract/__tests__/parts/Tooltip';
import { Button } from '../Button/Button';
import { Tooltip, TooltipTrigger } from './Tooltip';

// TooltipTrigger pairs a focusable trigger with its Tooltip; hover or focus the button.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tooltip/TooltipTrigger',
  component: TooltipTriggerDocs,
  // `children` (the trigger and its overlay) is required; the render writes them out.
  args: { children: undefined, delay: 300, closeDelay: 500, isDisabled: false, onOpenChange: fn() },
  argTypes: {
    delay: { control: { type: 'number', min: 0, max: 2000, step: 100 } },
    closeDelay: { control: { type: 'number', min: 0, max: 2000, step: 100 } },
    trigger: { control: 'inline-radio', options: ['hover', 'focus'] },
    isOpen: { control: 'boolean' },
    children: { control: false },
  },
  render: (args) => (
    <TooltipTrigger {...args}>
      <Button variant="ghost" aria-label="Copy link">⧉</Button>
      <Tooltip>Copy link</Tooltip>
    </TooltipTrigger>
  ),
});

export const Default = meta.story({});
export const FocusOnly = meta.story({ args: { trigger: 'focus' } });
