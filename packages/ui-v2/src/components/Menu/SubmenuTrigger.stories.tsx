import preview from '@abmex/storybook/preview';
import { SubmenuTrigger as SubmenuTriggerDocs } from '../../contract/__tests__/parts/Menu';
import { Button } from '../Button/Button';
import { Popover } from '../Popover/Popover';
import { Menu, MenuTrigger, SubmenuTrigger } from './Menu';

// SubmenuTrigger renders only inside a Menu: its Menu.Item opens the nested Popover.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Menu/SubmenuTrigger',
  component: SubmenuTriggerDocs,
  args: {
    delay: 200,
    // SubmenuTrigger takes exactly two children: the item and the submenu's Popover.
    children: [
      <Menu.Item key="item" id="share">Share</Menu.Item>,
      <Popover key="submenu">
        <Menu>
          <Menu.Item id="link">Copy link</Menu.Item>
          <Menu.Item id="email">Email</Menu.Item>
        </Menu>
      </Popover>,
    ],
  },
  argTypes: { children: { control: false } },
  render: (args) => (
    <MenuTrigger defaultOpen>
      <Button variant="outline">Actions</Button>
      <Popover>
        <Menu>
          <Menu.Item id="open">Open</Menu.Item>
          <SubmenuTrigger {...args} />
        </Menu>
      </Popover>
    </MenuTrigger>
  ),
  // The menu opens on load; its own frame on the Docs page keeps the popover in it.
  parameters: { docs: { story: { inline: false, height: '16rem' } } },
});

export const Default = meta.story({});
