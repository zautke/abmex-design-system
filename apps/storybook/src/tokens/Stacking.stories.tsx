import scale from '../../../../packages/themes/src/scale.tokens.json';
import preview from '../../.storybook/preview';
import { TokenTable, page } from './TokenTable';

const layers = Object.keys(scale).filter(name => name.startsWith('layer-'));

const meta = preview.meta({ title: 'ABMEX/Tokens/Stacking', parameters: { layout: 'fullscreen' } });

// Each card is placed with its own z-index token, later layers on top.
export const Layers = meta.story({
  render: () => (
    <div style={page}>
      <div style={{ position: 'relative', blockSize: `${layers.length * 2 + 4}rem` }}>
        {[...layers].reverse().map((name, i) => {
          const position = layers.length - 1 - i;
          return (
            <div key={name} style={{ position: 'absolute', insetInlineStart: `${position * 3}rem`, insetBlockStart: `${position * 2}rem`, zIndex: `var(--${name})`, inlineSize: '14rem', padding: 'calc(var(--spacing) * 3)', background: 'var(--overlay)', border: '1px solid var(--border-strong)', boxShadow: 'var(--shadow-overlay)', color: 'var(--fg)' }}>
              <code style={{ fontFamily: 'var(--font-mono)' }}>--{name}</code>
            </div>
          );
        })}
      </div>
      <TokenTable caption="Stacking layers" rows={layers.map(name => ({ name, cssVar: `--${name}`, specimen: <code style={{ fontFamily: 'var(--font-mono)' }}>z-{name}</code> }))} />
    </div>
  ),
});
