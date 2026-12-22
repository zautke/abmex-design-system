import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { expect, fn, waitFor } from 'storybook/test';
import { useThemeController } from './controller';
import { ThemeToggle, type ThemeToggleProps } from './ThemeToggle';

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

function ControlledToggle({ target, ...args }: ThemeToggleProps & { target: HTMLElement }) {
  const { resolved, isTransitioning, toggle } = useThemeController({ target, initial: 'dark' });
  return <ThemeToggle {...args} theme={resolved} isTransitioning={isTransitioning} onToggle={toggle} />;
}

// `useThemeController` owns the mode and writes it on its target: the document by default, here a
// local element, so the story never fights the Storybook toolbar.
export const WithController = meta.story({
  render: args => {
    const [target, setTarget] = useState<HTMLElement | null>(null);
    return (
      <div ref={setTarget} data-testid="theme-scope" className="inline-block bg-bg p-4">
        {target && <ControlledToggle {...args} target={target} />}
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const scope = canvas.getByTestId('theme-scope');
    await waitFor(() => expect(scope).toHaveAttribute('data-mode', 'dark'));
    await userEvent.click(await canvas.findByRole('button'));
    await waitFor(() => expect(scope).toHaveAttribute('data-mode', 'light'));
  },
});
