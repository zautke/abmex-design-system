import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { SettingsFields, type SettingsSectionSpec } from './SettingsFields';

type Density = 'compact' | 'comfortable' | 'spacious';

interface State {
  density: Density;
  sendOnEnter: boolean;
  serverUrl: string;
  quota: number;
}

const INITIAL: State = { density: 'comfortable', sendOnEnter: true, serverUrl: '', quota: 50 };

function sectionsFor(s: State, set: (patch: Partial<State>) => void, disabled: boolean): SettingsSectionSpec[] {
  return [
    {
      id: 'display',
      title: 'Display',
      description: 'How the conversation view is laid out.',
      fields: [
        {
          kind: 'segmented',
          id: 'density',
          label: 'Density',
          options: [
            { id: 'compact', label: 'Compact' },
            { id: 'comfortable', label: 'Comfortable' },
            { id: 'spacious', label: 'Spacious' },
          ],
          value: s.density,
          onChange: next => set({ density: next as Density }),
          disabled,
        },
        {
          kind: 'toggle',
          id: 'send',
          label: 'Send on Enter',
          description: 'Shift+Enter always adds a new line.',
          checked: s.sendOnEnter,
          onChange: sendOnEnter => set({ sendOnEnter }),
          hint: 'Applies to every composer.',
          disabled,
        },
      ],
    },
    {
      id: 'connection',
      title: 'Connection',
      fields: [
        {
          kind: 'text',
          id: 'url',
          label: 'Server URL',
          description: 'Leave empty to use the default.',
          type: 'url',
          placeholder: 'https://example.com',
          value: s.serverUrl,
          onChange: serverUrl => set({ serverUrl }),
          disabled,
        },
        {
          kind: 'segmented',
          id: 'quota',
          ariaLabel: 'Storage quota',
          description: 'Storage quota, unlabelled: the section heading names it.',
          options: [
            { id: 10, label: '10 MB' },
            { id: 50, label: '50 MB' },
            { id: 200, label: '200 MB' },
          ],
          value: s.quota,
          onChange: next => set({ quota: Number(next) }),
          disabled,
        },
      ],
    },
  ];
}

// Every field is controlled; the story holds the values.
function Consumer({ disabled = false }: { disabled?: boolean }) {
  const [state, setState] = useState(INITIAL);
  const set = (patch: Partial<State>) => setState(s => ({ ...s, ...patch }));
  return (
    <div style={{ width: '28rem', color: 'var(--fg)' }}>
      <SettingsFields sections={sectionsFor(state, set, disabled)} />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/SettingsFields',
  component: SettingsFields,
  args: { sections: sectionsFor(INITIAL, () => {}, false) },
  render: args => (
    <div style={{ width: '28rem', color: 'var(--fg)' }}>
      <SettingsFields {...args} />
    </div>
  ),
});

/** Static render of the args; use Interactive to change values. */
export const Default = meta.story({});

export const Interactive = meta.story({ render: () => <Consumer /> });

export const Disabled = meta.story({ render: () => <Consumer disabled /> });

export const Empty = meta.story({ args: { sections: [] } });
