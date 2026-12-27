import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { ColorSystem } from './ColorSystem';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/ColorSystem',
  component: ColorSystem,
  args: { color: 'oklch(78.48% 0.137 176.88)', unstyled: false, onChange: () => {} },
  argTypes: { color: { control: 'text' }, onChange: { control: false } },
});

/** Controlled: the 2D picker, hex and nine channel sliders edit one colour; every change is an oklch() string. */
export const Default = meta.story({
  render: function Render(args) {
    const [color, setColor] = useState(args.color);
    return (
      <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 2)' }}>
        <ColorSystem {...args} color={color} onChange={setColor} />
        <output style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>{color}</output>
      </div>
    );
  },
});
