import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ThemeToggle } from './ThemeToggle';

const meta = preview.meta({
  title: 'ABMEX/Components/ThemeToggle',
  component: ThemeToggle,
  args: { theme: 'dark', onToggle: fn(), isTransitioning: false, size: 20, duration: 300 },
  argTypes: {
    theme: { control: 'inline-radio', options: ['dark', 'light'] },
    size: { control: { type: 'range', min: 16, max: 48, step: 4 } },
    duration: { control: { type: 'range', min: 0, max: 1000, step: 50 } },
  },
});

export const Default = meta.story({});

export const Light = meta.story({ args: { theme: 'light' } });

export const Transitioning = meta.story({ args: { isTransitioning: true } });

export const Large = meta.story({ args: { size: 40 } });

// The icon morphs between sun and moon; it only reports the press, the story owns the state.
export const Interactive = meta.story({
  render: args => {
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    return <ThemeToggle {...args} theme={theme} onToggle={() => { setTheme(t => (t === 'dark' ? 'light' : 'dark')); args.onToggle(); }} />;
  },
});
