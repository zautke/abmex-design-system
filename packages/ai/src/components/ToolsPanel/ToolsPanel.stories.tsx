import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import {
  DEFAULT_QUOTA_BYTES,
  QUOTA_OPTIONS,
  ToolsPanel,
  type SettingsSectionSpec,
  type ToolsPanelValues,
  type ToolsPanelValuesProps,
} from './ToolsPanel';

const VALUES: ToolsPanelValues = {
  tavilyApiKey: '',
  braveApiKey: '',
  webSearchProvider: 'auto',
  vfsQuotaBytes: DEFAULT_QUOTA_BYTES,
  shellEnabled: false,
};

// Fully controlled: the story holds `values` and applies each patch.
function Consumer(args: ToolsPanelValuesProps) {
  const [values, setValues] = useState(args.values);
  useEffect(() => setValues(args.values), [args.values]);
  return (
    <div style={{ width: '28rem', color: 'var(--fg)' }}>
      <ToolsPanel
        {...args}
        values={values}
        onChange={(patch) => {
          setValues((v) => ({ ...v, ...patch }));
          args.onChange(patch);
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/AI/Settings/ToolsPanel',
  // ToolsPanel takes a union (values mode | sections mode). The controls follow values mode;
  // SectionsMode below renders the other branch.
  component: ToolsPanel as (props: ToolsPanelValuesProps) => ReturnType<typeof ToolsPanel>,
  args: { values: VALUES, onChange: fn() },
  argTypes: { className: { control: false }, ref: { control: false }, onToggleReveal: { control: false } },
  render: (args) => <Consumer {...args} />,
});

export const Default = meta.story({});

export const Configured = meta.story({
  args: {
    values: {
      tavilyApiKey: 'key-0123456789abcdef',
      braveApiKey: 'key-fedcba9876543210',
      webSearchProvider: 'auto',
      vfsQuotaBytes: QUOTA_OPTIONS[2]!.bytes,
      shellEnabled: true,
    },
  },
});

export const KeysRevealed = meta.story({
  args: {
    values: { ...VALUES, tavilyApiKey: 'key-0123456789abcdef', braveApiKey: 'key-fedcba9876543210' },
    revealed: { tavily: true, brave: true },
  },
});

export const CustomShellDescription = meta.story({
  args: { shellDescription: 'Runs commands through the local helper service. Start it before turning this on.' },
});

type Backend = 'auto' | 'search-a' | 'search-b';

function SectionsConsumer() {
  const [backend, setBackend] = useState<Backend>('auto');
  const [budget, setBudget] = useState(3000);
  const [shell, setShell] = useState(false);
  const [note, setNote] = useState('');
  const sections: SettingsSectionSpec[] = [
    {
      id: 'search',
      title: 'Web search',
      description: 'Which backend answers search calls.',
      fields: [
        {
          kind: 'segmented',
          label: 'Backend',
          options: [
            { id: 'auto', label: 'Auto' },
            { id: 'search-a', label: 'Search A' },
            { id: 'search-b', label: 'Search B' },
          ],
          value: backend,
          onChange: (next) => setBackend(next as Backend),
        },
        {
          kind: 'segmented',
          label: 'Result budget',
          options: [
            { id: 1000, label: '1k' },
            { id: 3000, label: '3k' },
            { id: 6000, label: '6k' },
          ],
          value: budget,
          onChange: (next) => setBudget(Number(next)),
        },
        { kind: 'text', label: 'Search note', description: 'Free text kept with the setting.', value: note, onChange: setNote, placeholder: 'optional' },
      ],
    },
    {
      id: 'shell',
      title: 'Shell access',
      fields: [{ kind: 'toggle', ariaLabel: 'Shell access', checked: shell, onChange: setShell }],
    },
  ];
  return (
    <div style={{ width: '28rem', color: 'var(--fg)' }}>
      <ToolsPanel sections={sections} />
    </div>
  );
}

/** Sections mode: the consumer describes its own fields as data. */
export const SectionsMode = meta.story({ render: () => <SectionsConsumer /> });
