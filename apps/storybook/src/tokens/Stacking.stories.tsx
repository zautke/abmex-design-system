import scale from '../../../../packages/themes/src/scale.tokens.json';
import preview from '../../.storybook/preview';
import { TokenTable, page } from './TokenTable';

const layers = Object.keys(scale).filter(name => name.startsWith('layer-'));

const meta = preview.meta({
  title: 'ABMEX/Tokens/Stacking',
  parameters: {
    layout: 'fullscreen',
    // The rendered token tables run to hundreds of lines of generated JSX; the story's own source is the code to read.
    docs: { source: { type: 'code' } },
  },
});

// Each card is placed with its own z-index token, later layers on top.
export const Layers = meta.story({
  args: { filter: '', specimen: '' },
  argTypes: {
    filter: { control: 'text', description: 'Show only tokens whose name contains this text' },
    specimen: { control: 'text', description: 'Card text; empty shows each layer\'s token name' },
  },
  render: ({ filter, specimen }) => {
    const shown = layers.filter(name => name.includes(filter));
    return (
    <div style={page}>
      <div style={{ position: 'relative', blockSize: `${shown.length * 2 + 4}rem` }}>
        {[...shown].reverse().map((name, i) => {
          const position = shown.length - 1 - i;
          return (
            <div key={name} style={{ position: 'absolute', insetInlineStart: `${position * 3}rem`, insetBlockStart: `${position * 2}rem`, zIndex: `var(--${name})`, inlineSize: '14rem', padding: 'calc(var(--spacing) * 3)', background: 'var(--overlay)', border: 'var(--border-width) solid var(--border-strong)', boxShadow: 'var(--shadow-overlay)', color: 'var(--fg)' }}>
              <code style={{ fontFamily: 'var(--font-mono)' }}>{specimen || `--${name}`}</code>
            </div>
          );
        })}
      </div>
      <TokenTable caption="Stacking layers" rows={shown.map(name => ({ name, cssVar: `--${name}`, specimen: <code style={{ fontFamily: 'var(--font-mono)' }}>z-{name}</code> }))} />
    </div>
    );
  },
});
