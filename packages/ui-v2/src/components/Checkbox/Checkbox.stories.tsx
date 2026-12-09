import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Checkbox } from './Checkbox';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Checkbox',
  component: Checkbox,
  args: { children: 'Email me about replies', isDisabled: false, isIndeterminate: false, unstyled: false, onChange: fn() },
  argTypes: {
    isInvalid: { control: 'boolean' },
    isSelected: { control: false },
    slotProps: { control: false },
    children: { control: 'text' },
    className: { control: false },
    style: { control: false },
  },
});

export const Default = meta.story({});
export const Indeterminate = meta.story({ args: { isIndeterminate: true } });
export const Disabled = meta.story({ args: { isDisabled: true, defaultSelected: true } });
/** slotProps.box (OD-2) styles the internally rendered box by state. */
export const BoxSlotProps = meta.story({ args: { slotProps: { box: ({ isSelected }) => ({ className: isSelected ? 'scale-110' : '' }) } } });
