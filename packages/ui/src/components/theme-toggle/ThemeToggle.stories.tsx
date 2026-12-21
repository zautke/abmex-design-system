import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { useThemeController } from './controller';
import { ThemeToggle } from './ThemeToggle';

const meta = preview.meta({
  title: 'ABMEX/UI/ThemeToggle',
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

// `useThemeController` owns the mode and writes it on the document. This story writes a demo attribute,
// so the Storybook toolbar keeps control of the real `data-mode`.
export const WithController = meta.story({
  render: args => {
    const { resolved, isTransitioning, toggle } = useThemeController({ attribute: 'data-demo-mode', initial: 'dark' });
    return <ThemeToggle {...args} theme={resolved} isTransitioning={isTransitioning} onToggle={toggle} />;
  },
  play: async ({ canvas, userEvent }) => {
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-demo-mode', 'dark'));
    await userEvent.click(canvas.getByRole('button'));
    await waitFor(() => expect(document.documentElement).toHaveAttribute('data-demo-mode', 'light'));
  },
});
