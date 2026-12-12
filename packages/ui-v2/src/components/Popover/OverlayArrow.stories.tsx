import preview from '@abmex/storybook/preview';
import { OverlayArrow } from '../../contract/__tests__/parts/Popover';
import { Button } from '../Button/Button';
import { Dialog, DialogTrigger } from '../Dialog/Dialog';
import { Popover } from './Popover';

// Popover.Arrow is the Popover's first child; press the button to open the Popover and see it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Popover/OverlayArrow',
  component: OverlayArrow,
  args: { className: '' },
  argTypes: { className: { control: 'text' }, style: { control: false }, children: { control: false }, render: { control: false } },
});

export const Bottom = meta.story({
  render: (args) => (
    <DialogTrigger>
      <Button variant="outline">Show details</Button>
      <Popover placement="bottom">
        <Popover.Arrow {...args} />
        <Dialog aria-label="Details" className="max-w-64">The arrow points at the trigger, on whichever side the popover lands.</Dialog>
      </Popover>
    </DialogTrigger>
  ),
});
export const Top = meta.story({
  render: (args) => (
    <DialogTrigger>
      <Button variant="outline">Show details</Button>
      <Popover placement="top">
        <Popover.Arrow {...args} />
        <Dialog aria-label="Details" className="max-w-64">The arrow points at the trigger, on whichever side the popover lands.</Dialog>
      </Popover>
    </DialogTrigger>
  ),
});
export const Start = meta.story({
  render: (args) => (
    <DialogTrigger>
      <Button variant="outline">Show details</Button>
      <Popover placement="start">
        <Popover.Arrow {...args} />
        <Dialog aria-label="Details" className="max-w-64">The arrow points at the trigger, on whichever side the popover lands.</Dialog>
      </Popover>
    </DialogTrigger>
  ),
});
export const End = meta.story({
  render: (args) => (
    <DialogTrigger>
      <Button variant="outline">Show details</Button>
      <Popover placement="end">
        <Popover.Arrow {...args} />
        <Dialog aria-label="Details" className="max-w-64">The arrow points at the trigger, on whichever side the popover lands.</Dialog>
      </Popover>
    </DialogTrigger>
  ),
});
