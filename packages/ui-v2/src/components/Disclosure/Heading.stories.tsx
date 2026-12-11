import preview from '@abmex/storybook/preview';
import { DisclosureHeading } from '../../contract/__tests__/parts/Disclosure';
import { Disclosure } from './Disclosure';

// Disclosure.Heading renders inside a Disclosure and holds its Trigger.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Disclosure/Heading',
  component: DisclosureHeading,
  args: { level: 3, size: 'md' },
  argTypes: { level: { control: { type: 'number', min: 1, max: 6 } }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Disclosure defaultExpanded>
      <Disclosure.Heading {...args}>
        <Disclosure.Trigger>
          Shipping details
          <Disclosure.Indicator />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Panel>Orders ship within two working days.</Disclosure.Panel>
    </Disclosure>
  ),
});

export const Default = meta.story({});
