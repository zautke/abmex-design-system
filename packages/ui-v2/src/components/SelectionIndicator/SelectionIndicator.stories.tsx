import preview from '@abmex/storybook/preview';
import { Tabs } from '../Tabs/Tabs';
import { SelectionIndicator } from './SelectionIndicator';

/** Shown inside ABMEX Tabs, where RAC moves it to the selected tab. */
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SelectionIndicator',
  component: SelectionIndicator,
  args: { unstyled: false },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <Tabs>
      <Tabs.List aria-label="Sections">
        {['Overview', 'Activity', 'Settings'].map((t) => (
          <Tabs.Tab key={t} id={t} className="relative data-selected:bg-transparent">{t}<SelectionIndicator {...args} /></Tabs.Tab>
        ))}
      </Tabs.List>
      <Tabs.Panels>
        {['Overview', 'Activity', 'Settings'].map((t) => <Tabs.Panel key={t} id={t}>{t} panel</Tabs.Panel>)}
      </Tabs.Panels>
    </Tabs>
  ),
});

export const InTabs = meta.story({});
