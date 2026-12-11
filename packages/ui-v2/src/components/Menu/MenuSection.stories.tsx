import preview from '@abmex/storybook/preview';
import { MenuSection } from '../../contract/__tests__/parts/Menu';
import { Header } from '../Header/Header';
import { Menu } from './Menu';

// Menu.Section renders only inside a Menu; the controls drive the first section.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Menu/MenuSection',
  component: MenuSection,
  args: { id: 'file', 'aria-label': 'File', selectionMode: 'none' },
  argTypes: { selectionMode: { control: 'inline-radio', options: ['none', 'single', 'multiple'] }, className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false }, dependencies: { control: false }, value: { control: false }, selectedKeys: { control: false }, defaultSelectedKeys: { control: false } },
  render: (args) => (
    <Menu aria-label="Actions" className="max-w-64 border border-border rounded-base">
      <Menu.Section {...args}>
        <Header>File</Header>
        <Menu.Item id="open">Open</Menu.Item>
        <Menu.Item id="rename">Rename</Menu.Item>
      </Menu.Section>
      <Menu.Section id="danger">
        <Header>Danger</Header>
        <Menu.Item id="delete">Delete</Menu.Item>
      </Menu.Section>
    </Menu>
  ),
});

export const Default = meta.story({});
export const Checkable = meta.story({ args: { selectionMode: 'multiple' } });
