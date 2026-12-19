import preview from '@abmex/storybook/preview';
import { DisclosurePanel } from '../../contract/__tests__/parts/Disclosure';
import { Disclosure } from './Disclosure';

// Disclosure.Panel renders inside a Disclosure; it shows while the Disclosure is expanded.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Disclosure/DisclosurePanel',
  component: DisclosurePanel,
  args: { children: 'Orders ship within two working days.', role: 'group' },
  argTypes: { role: { control: 'inline-radio', options: ['group', 'region'] }, className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Disclosure defaultExpanded>
      <Disclosure.Heading>
        <Disclosure.Trigger>
          Shipping details
          <Disclosure.Indicator />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Panel {...args} />
    </Disclosure>
  ),
});

export const Default = meta.story({});
