import preview from '@abmex/storybook/preview';
import { Button } from '../Button/Button';
import { Dialog, DialogTrigger } from '../Dialog/Dialog';
import { Popover } from './Popover';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Popover',
  component: Popover,
  args: { placement: 'bottom', offset: 8, unstyled: false },
  argTypes: {
    placement: { control: 'select', options: ['top', 'bottom', 'start', 'end', 'top start', 'bottom start'] },
    offset: { control: { type: 'number', min: 0, max: 32 } },
    className: { control: false },
    style: { control: false },
    children: { control: false },
    render: { control: false },
  },
  render: (args) => (
    <DialogTrigger>
      <Button variant="outline">Show details</Button>
      <Popover {...args}>
        <Dialog aria-label="Details" className="max-w-64">Popovers hold small, non-modal content next to their trigger.</Dialog>
      </Popover>
    </DialogTrigger>
  ),
});

export const Default = meta.story({});
export const Top = meta.story({ args: { placement: 'top' } });
