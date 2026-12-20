import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { MenuTrigger as MenuTriggerDocs } from '../../contract/__tests__/parts/Menu';
import { Button } from '../Button/Button';
import { Popover } from '../Popover/Popover';
import { Menu, MenuTrigger } from './Menu';

// MenuTrigger pairs the trigger Button with the Popover that holds the Menu.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Menu/MenuTrigger',
  component: MenuTriggerDocs,
  args: {
    defaultOpen: false,
    trigger: 'press',
    onOpenChange: fn(),
    children: (
      <>
        <Button variant="outline">Actions</Button>
        <Popover>
          <Menu>
            <Menu.Item id="open">Open</Menu.Item>
            <Menu.Item id="rename">Rename</Menu.Item>
            <Menu.Item id="delete">Delete</Menu.Item>
          </Menu>
        </Popover>
      </>
    ),
  },
  argTypes: { trigger: { control: 'inline-radio', options: ['press', 'longPress'] }, isOpen: { control: false }, children: { control: false } },
  render: (args) => <MenuTrigger {...args} />,
});

export const Default = meta.story({});
/** Open on load (rendered in its own frame on the Docs page, so the popover stays in it). */
export const Open = meta.story({ args: { defaultOpen: true }, parameters: { docs: { story: { inline: false, height: '16rem' } } } });
