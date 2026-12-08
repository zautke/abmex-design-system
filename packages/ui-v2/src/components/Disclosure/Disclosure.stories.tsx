import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { Disclosure } from './Disclosure';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Disclosure',
  component: Disclosure,
  args: { defaultExpanded: false, isDisabled: false, unstyled: false, onExpandedChange: fn() },
  argTypes: {
    isExpanded: { control: false },
    className: { control: false },
    style: { control: false },
    render: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <Disclosure {...args}>
      <Disclosure.Heading>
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

export const Expanded = meta.story({ args: { defaultExpanded: true } });

export const Disabled = meta.story({ args: { isDisabled: true } });

export const Unstyled = meta.story({ args: { unstyled: true, defaultExpanded: true } });

/** Second composition from the same parts: indicator first, outline trigger, state owned outside. */
export const ControlledFromOutside = meta.story({
  render: (args) => {
    const [expanded, setExpanded] = useState(false);
    return (
      <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 3)', justifyItems: 'start' }}>
        <Button variant="outline" size="sm" onPress={() => setExpanded((open) => !open)}>
          {expanded ? 'Collapse from outside' : 'Expand from outside'}
        </Button>
        <Disclosure {...args} isExpanded={expanded} onExpandedChange={(next) => { setExpanded(next); args.onExpandedChange?.(next); }}>
          <Disclosure.Heading level={4}>
            <Disclosure.Trigger variant="outline" className="justify-start">
              <Disclosure.Indicator />
              Advanced settings
            </Disclosure.Trigger>
          </Disclosure.Heading>
          <Disclosure.Panel>These settings are rarely needed.</Disclosure.Panel>
        </Disclosure>
      </div>
    );
  },
});
