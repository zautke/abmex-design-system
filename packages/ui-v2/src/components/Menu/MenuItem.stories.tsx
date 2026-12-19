import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { MenuItem } from '../../contract/__tests__/parts/Menu';
import { Menu } from './Menu';

// Menu.Item renders only inside a Menu; the controls drive the first item.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Menu/MenuItem',
  component: MenuItem,
  args: { id: 'open', children: 'Open', textValue: 'Open', isDisabled: false, onAction: fn() },
  argTypes: { className: { control: false }, style: { control: false }, value: { control: false }, render: { control: false } },
  render: (args) => (
    <Menu aria-label="Actions" className="max-w-64 border border-border rounded-base">
      <Menu.Item {...args} />
      <Menu.Item id="rename">Rename</Menu.Item>
      <Menu.Item id="delete">Delete</Menu.Item>
    </Menu>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
