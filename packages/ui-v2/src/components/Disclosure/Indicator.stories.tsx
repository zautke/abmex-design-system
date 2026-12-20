import preview from '@abmex/storybook/preview';
import type { ComponentProps } from 'react';
import { DisclosureIndicator } from '../../contract/__tests__/parts/Disclosure';
import { Disclosure } from './Disclosure';

// Disclosure.Indicator renders inside a Disclosure's Trigger and turns as the Disclosure expands.
const inDisclosure = (expanded: boolean) => (args: ComponentProps<typeof Disclosure.Indicator>) => (
  <Disclosure defaultExpanded={expanded}>
    <Disclosure.Heading>
      <Disclosure.Trigger>
        <Disclosure.Indicator {...args} />
        Advanced settings
      </Disclosure.Trigger>
    </Disclosure.Heading>
    <Disclosure.Panel>These settings are rarely needed.</Disclosure.Panel>
  </Disclosure>
);

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Disclosure/Indicator',
  component: DisclosureIndicator,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: inDisclosure(false),
});

export const Collapsed = meta.story({});
export const Expanded = meta.story({ render: inDisclosure(true) });
