import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { CopyCommandCallout } from './CopyCommandCallout';

const COMMANDS = [
  { label: 'Copy scoped command', command: 'export EXAMPLE_ALLOWED_ORIGINS="https://example.com"' },
  { label: 'Copy open command', command: 'export EXAMPLE_ALLOWED_ORIGINS="*"' },
];

const meta = preview.meta({
  title: 'ABMEX/Components/CopyCommandCallout',
  component: CopyCommandCallout,
  args: {
    title: 'The server refused this origin',
    description: 'Allow this origin on the server, restart it, then test the connection again.',
    commands: COMMANDS,
    variant: 'full',
    status: 'warning',
    // In-memory clipboard: stories never touch navigator.clipboard.
    onCopy: fn(async (_value: string) => {}),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['full', 'compact'] },
    status: { control: 'inline-radio', options: ['default', 'accent', 'success', 'warning', 'danger'] },
  },
  render: args => (
    <div style={{ width: '30rem' }}>
      <CopyCommandCallout {...args} />
    </div>
  ),
});

export const Default = meta.story({});

export const Compact = meta.story({ args: { variant: 'compact' } });

export const SingleCommand = meta.story({ args: { commands: COMMANDS.slice(0, 1) } });

export const WithLinks = meta.story({
  args: {
    links: [
      { label: 'Read the setup guide', url: 'https://example.com/docs/setup' },
      { label: 'Troubleshooting', url: 'https://example.com/docs/troubleshooting' },
    ],
  },
});

export const Statuses = meta.story({
  render: args => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'calc(var(--spacing) * 3)', width: '30rem' }}>
      {(['default', 'accent', 'success', 'warning', 'danger'] as const).map(status => (
        <CopyCommandCallout key={status} {...args} status={status} title={`Status: ${status}`} variant="compact" />
      ))}
    </div>
  ),
});
