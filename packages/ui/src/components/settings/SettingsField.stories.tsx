import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { SegmentedControl } from '../status/SegmentedControl';
import { SettingsField } from './SettingsLayout';

type Provider = 'auto' | 'search-a' | 'search-b';

// SettingsField names a control that has no label of its own; the story's
// control is a live segmented choice.
function ProviderChoice() {
  const [value, setValue] = useState<Provider>('auto');
  return (
    <SegmentedControl
      options={[
        { id: 'auto', label: 'Auto' },
        { id: 'search-a', label: 'Search A' },
        { id: 'search-b', label: 'Search B' },
      ]}
      value={value}
      onChange={setValue}
      label="Default provider"
    />
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/SettingsField',
  component: SettingsField,
  args: {
    label: 'Default provider',
    description: 'Used when a request does not name one.',
    children: <ProviderChoice />,
  },
  argTypes: { children: { control: false } },
  render: args => (
    <div style={{ width: '28rem', color: 'var(--fg)' }}>
      <SettingsField {...args} />
    </div>
  ),
});

export const Default = meta.story({});

export const WithoutDescription = meta.story({ args: { description: undefined } });

/** A non-string label needs `ariaLabel` so the group still has a name. */
export const RichLabel = meta.story({
  args: {
    label: (
      <span>
        Default provider <span style={{ color: 'var(--fg-muted)' }}>(optional)</span>
      </span>
    ),
    ariaLabel: 'Default provider',
  },
});
