import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { Header } from '../Header/Header';
import { Keyboard } from '../Keyboard/Keyboard';
import { Popover } from '../Popover/Popover';
import { Separator } from '../Separator/Separator';
import { Menu, MenuTrigger, SubmenuTrigger } from './Menu';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Menu',
  component: Menu,
  args: { selectionMode: 'none', unstyled: false, onAction: fn() },
  argTypes: {
    selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] },
    items: { control: false },
    className: { control: false },
    style: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <MenuTrigger>
      <Button variant="outline">Actions</Button>
      <Popover>
        <Menu {...args}>
          <Menu.Section>
            <Header>File</Header>
            <Menu.Item id="open">Open <Keyboard>⌘O</Keyboard></Menu.Item>
            <Menu.Item id="rename">Rename</Menu.Item>
          </Menu.Section>
          <Separator />
          <SubmenuTrigger>
            <Menu.Item id="share">Share</Menu.Item>
            <Popover>
              <Menu onAction={args.onAction}>
                <Menu.Item id="link">Copy link</Menu.Item>
                <Menu.Item id="email">Email</Menu.Item>
              </Menu>
            </Popover>
          </SubmenuTrigger>
          <Menu.Item id="delete">Delete</Menu.Item>
        </Menu>
      </Popover>
    </MenuTrigger>
  ),
});

export const Default = meta.story({});
/** Second composition: inline menu with checkable items (selectionMode multiple). */
export const InlineCheckable = meta.story({
  args: { selectionMode: 'multiple', 'aria-label': 'View options' },
  render: (args) => (
    <Menu {...args} defaultSelectedKeys={['grid']} className="max-w-64 border border-border rounded-base">
      <Menu.Item id="grid">Show grid</Menu.Item>
      <Menu.Item id="rulers">Show rulers</Menu.Item>
    </Menu>
  ),
});
