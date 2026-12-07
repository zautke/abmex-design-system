import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ThemeTransitionSlider } from './ThemeTransitionSlider';

const meta = preview.meta({
  title: 'ABMEX/Components/ThemeTransitionSlider',
  component: ThemeTransitionSlider,
  args: { value: 550, onValueChange: fn() },
  argTypes: { value: { control: { type: 'range', min: 150, max: 1000, step: 25 } } },
});

export const Default = meta.story({});

export const Fast = meta.story({ args: { value: 150 } });

export const CustomLabel = meta.story({ args: { label: 'Mode change speed' } });

export const Controlled = meta.story({
  render: args => {
    const [ms, setMs] = useState(400);
    return (
      <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 2)', width: '20rem', color: 'var(--fg)' }}>
        <ThemeTransitionSlider value={ms} onValueChange={v => { setMs(v); args.onValueChange?.(v); }} />
        <output>{ms} ms</output>
      </div>
    );
  },
});
