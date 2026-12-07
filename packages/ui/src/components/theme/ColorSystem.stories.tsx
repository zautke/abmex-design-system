import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { COLOR_FAMILIES, DEFAULT_LCH } from '../../types/theme';
import { formatOklch } from '../../utils/themePalette';
import { ColorSystem, type ColorSystemProps } from './ColorSystem';

// Seeds come from the library's family anchors; no colour literals here.
const SEED = formatOklch(DEFAULT_LCH.teal);

// The parent echoes every emitted value back, as the component's contract asks,
// and shows the current value under the picker.
function Echo(args: ColorSystemProps) {
  const [color, setColor] = useState(args.color);
  useEffect(() => setColor(args.color), [args.color]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'calc(var(--spacing) * 2)', color: 'var(--fg)' }}>
      <ColorSystem
        color={color}
        onChange={next => {
          setColor(next);
          args.onChange(next);
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 'calc(var(--spacing) * 2)' }}>
        <span
          aria-hidden
          style={{ width: '1rem', height: '1rem', borderRadius: '0.25rem', border: '1px solid var(--border)', background: color }}
        />
        <code style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{color}</code>
      </div>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/ColorSystem',
  component: ColorSystem,
  args: { color: SEED, onChange: fn() },
  argTypes: {
    color: { control: 'select', options: COLOR_FAMILIES.map(f => formatOklch(DEFAULT_LCH[f])) },
  },
  render: args => <Echo {...args} />,
});

export const Default = meta.story({});

export const Rose = meta.story({ args: { color: formatOklch(DEFAULT_LCH.rose) } });

export const Amber = meta.story({ args: { color: formatOklch(DEFAULT_LCH.amber) } });

export const AllFamilies = meta.story({
  render: args => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'calc(var(--spacing) * 4)' }}>
      {COLOR_FAMILIES.map(family => (
        <Echo key={family} {...args} color={formatOklch(DEFAULT_LCH[family])} />
      ))}
    </div>
  ),
});
