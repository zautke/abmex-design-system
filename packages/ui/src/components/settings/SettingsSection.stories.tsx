import preview from '@abmex/storybook/preview';
import { SettingsSection } from './SettingsLayout';

const BODY = (
  <p style={{ margin: 0, fontSize: '0.875rem' }}>Section content goes here: fields, lists or a panel.</p>
);

const meta = preview.meta({
  title: 'ABMEX/Components/SettingsSection',
  component: SettingsSection,
  args: {
    title: 'Web search',
    description: 'Keys for search backends. Without a key the default backend is used.',
    children: BODY,
  },
  argTypes: { children: { control: false } },
  render: args => (
    <div style={{ width: '28rem', color: 'var(--fg)' }}>
      <SettingsSection {...args} />
    </div>
  ),
});

export const Default = meta.story({});

export const WithoutDescription = meta.story({ args: { description: undefined } });

export const Stacked = meta.story({
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'calc(var(--spacing) * 6)', width: '28rem', color: 'var(--fg)' }}>
      <SettingsSection title="Display" description="How the conversation view is laid out.">
        {BODY}
      </SettingsSection>
      <SettingsSection title="Connection" description="Where requests are sent.">
        {BODY}
      </SettingsSection>
      <SettingsSection title="Advanced">{BODY}</SettingsSection>
    </div>
  ),
});
