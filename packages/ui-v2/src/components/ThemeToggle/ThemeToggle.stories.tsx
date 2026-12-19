import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { ThemeToggle, type ThemePreference } from './ThemeToggle';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ThemeToggle',
  component: ThemeToggle,
  args: { unstyled: false },
  argTypes: { value: { control: false }, labels: { control: 'object' }, className: { control: false }, style: { control: false } },
  render: (args) => {
    const [mode, setMode] = useState<ThemePreference>('system');
    return (
      <div className="flex flex-col items-start gap-2">
        <ThemeToggle {...args} value={mode} onChange={setMode} />
        <span className="text-sm text-fg-muted">Preference: {mode} (the consumer applies it with the @abmex/themes controller)</span>
      </div>
    );
  },
});

export const Default = meta.story({});
