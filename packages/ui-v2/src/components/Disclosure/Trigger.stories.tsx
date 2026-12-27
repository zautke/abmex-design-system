import preview from '@abmex/storybook/preview';
import { DisclosureTrigger } from '../../contract/__tests__/parts/Disclosure';
import { Disclosure } from './Disclosure';

// Disclosure.Trigger renders inside a Disclosure's Heading and toggles the Panel.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Disclosure/Trigger',
  component: DisclosureTrigger,
  args: { variant: 'ghost', size: 'md', isDisabled: false },
  argTypes: { variant: { control: 'inline-radio', options: ['solid', 'outline', 'ghost'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Disclosure>
      <Disclosure.Heading>
        <Disclosure.Trigger {...args}>
          Shipping details
          <Disclosure.Indicator />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Panel>Orders ship within two working days.</Disclosure.Panel>
    </Disclosure>
  ),
});

export const Default = meta.story({});
export const Outline = meta.story({ args: { variant: 'outline' } });
