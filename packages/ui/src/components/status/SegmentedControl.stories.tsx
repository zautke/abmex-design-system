import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { useEffect, useState } from 'react';
import { SegmentedControl, type SegmentedControlProps } from './SegmentedControl';

const effort = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

function Harness({ value: initial, onChange, ...rest }: SegmentedControlProps<string | number>) {
  const [value, setValue] = useState(initial);
  useEffect(() => setValue(initial), [initial]);
  return (
    <SegmentedControl
      {...rest}
      value={value}
      onChange={next => {
        onChange(next);
        setValue(next);
      }}
    />
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/SegmentedControl',
  component: SegmentedControl,
  args: { options: effort, value: 'medium', label: 'Reasoning effort', size: 'sm', disabled: false, onChange: fn() },
  argTypes: {
    value: { control: 'inline-radio', options: ['low', 'medium', 'high'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
  },
  render: args => <Harness {...args} />,
});

export const Default = meta.story({});

export const Sizes = meta.story({
  render: args => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'calc(var(--spacing) * 4)', alignItems: 'flex-start' }}>
      {(['sm', 'md', 'lg'] as const).map(size => (
        <Harness key={size} {...args} size={size} label={`Reasoning effort, ${size}`} />
      ))}
    </div>
  ),
});

export const Disabled = meta.story({ args: { disabled: true } });

/** Numeric ids round-trip: `onChange` receives the number, not its string key. */
export const NumericOptions = meta.story({
  args: {
    options: [1, 2, 4, 8].map(n => ({ id: n, label: `${n}×` })),
    value: 2,
    label: 'Parallel requests',
  },
  argTypes: { value: { control: 'inline-radio', options: [1, 2, 4, 8] } },
});

/** Options wrap onto a new line when the container is narrow. */
export const ManyOptions = meta.story({
  args: {
    options: ['Off', 'Minimal', 'Low', 'Medium', 'High', 'Maximum'].map(label => ({ id: label.toLowerCase(), label })),
    value: 'low',
    label: 'Verbosity',
  },
  argTypes: { value: { control: 'select', options: ['off', 'minimal', 'low', 'medium', 'high', 'maximum'] } },
  render: args => (
    <div style={{ width: '16rem' }}>
      <Harness {...args} />
    </div>
  ),
});
