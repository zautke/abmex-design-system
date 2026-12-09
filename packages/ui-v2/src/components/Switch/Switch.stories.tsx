import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Switch } from './Switch';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Switch',
  component: Switch,
  args: { children: 'Low power mode', isDisabled: false, isReadOnly: false, unstyled: false, onChange: fn() },
  argTypes: {
    isSelected: { control: false },
    slotProps: { control: false },
    children: { control: 'text' },
    className: { control: false },
    style: { control: false },
  },
});

export const Default = meta.story({});
export const On = meta.story({ args: { defaultSelected: true } });
export const Disabled = meta.story({ args: { isDisabled: true } });
