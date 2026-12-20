import preview from '@abmex/storybook/preview';
import { TabsList } from '../../contract/__tests__/parts/Tabs';
import { Tabs } from './Tabs';

// Tabs.List renders only inside Tabs; the controls drive the list.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tabs/TabList',
  component: TabsList,
  args: { 'aria-label': 'Project' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false }, dependencies: { control: false } },
  render: (args) => (
    <Tabs>
      <Tabs.List {...args}>
        <Tabs.Tab id="overview">Overview</Tabs.Tab>
        <Tabs.Tab id="activity">Activity</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel id="overview">A summary of the project.</Tabs.Panel>
        <Tabs.Panel id="activity">Recent changes and comments.</Tabs.Panel>
      </Tabs.Panels>
    </Tabs>
  ),
});

export const Default = meta.story({});
