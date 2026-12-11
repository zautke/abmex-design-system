import preview from '@abmex/storybook/preview';
import { TabsPanel } from '../../contract/__tests__/parts/Tabs';
import { Tabs } from './Tabs';

// Tabs.Panel renders only inside Tabs.Panels; the controls drive the first panel.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Tabs/TabPanel',
  component: TabsPanel,
  args: { id: 'overview', children: 'A summary of the project.', shouldForceMount: false },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Tabs>
      <Tabs.List aria-label="Project">
        <Tabs.Tab id="overview">Overview</Tabs.Tab>
        <Tabs.Tab id="activity">Activity</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panels>
        <Tabs.Panel {...args} />
        <Tabs.Panel id="activity">Recent changes and comments.</Tabs.Panel>
      </Tabs.Panels>
    </Tabs>
  ),
});

export const Default = meta.story({});
