import tokens from '@abmex/themes/phosphor/tokens.json';
import preview from '../../.storybook/preview';
import { TokenTable, page } from './TokenTable';

const meta = preview.meta({ title: 'ABMEX/Tokens/Scale', parameters: { layout: 'fullscreen' } });

// On the web the spacing scale is Tailwind's --spacing unit (0.25rem): space-n is n units.
export const Spacing = meta.story({
  // The live JSX lists every spacing token as a row (over 120 lines); the story's source says the same in ten.
  parameters: { docs: { source: { type: 'code' } } },
  args: { filter: '' },
  argTypes: { filter: { control: 'text', description: 'Show only tokens whose name contains this text' } },
  render: ({ filter }) => (
    <div style={page}>
      <TokenTable
        caption="Spacing"
        rows={tokens.spacing.tokens.filter(t => t.name.includes(filter)).map(t => {
          const steps = Number(t.name.replace('space-', ''));
          return { name: t.name, cssVar: '--spacing', value: `${steps} × --spacing = ${t.value}`, usage: t.usage, specimen: <span style={{ display: 'inline-block', blockSize: '0.75rem', inlineSize: `calc(var(--spacing) * ${steps})`, background: 'var(--primary)' }} /> };
        })}
      />
    </div>
  ),
});

export const Radius = meta.story({
  args: { filter: '' },
  argTypes: { filter: { control: 'text', description: 'Show only tokens whose name contains this text' } },
  render: ({ filter }) => (
    <div style={page}>
      <TokenTable
        caption="Radius"
        rows={tokens.radius.tokens.filter(t => t.name.includes(filter)).map(t => ({
          name: t.name, cssVar: `--${t.name}`, usage: t.usage,
          specimen: <span style={{ display: 'inline-block', inlineSize: '3rem', blockSize: '3rem', background: 'var(--surface-2)', border: 'var(--border-width) solid var(--border-strong)', borderRadius: `var(--${t.name}, ${t.value})` }} />,
        }))}
      />
    </div>
  ),
});

export const BordersAndShadows = meta.story({
  args: { category: 'All' },
  argTypes: { category: { control: 'select', options: ['All', 'Border and ring', 'Shadow'], description: 'Show one category' } },
  render: ({ category }) => (
    <div style={page}>
      {category !== 'Shadow' && <TokenTable
        caption="Border and ring"
        rows={['border-width', 'ring-width', 'ring-offset'].map(name => ({
          name, cssVar: `--${name}`,
          specimen: name === 'border-width'
            ? <span style={{ display: 'inline-block', inlineSize: '4rem', blockSize: '2rem', border: 'var(--border-width) solid var(--border-strong)' }} />
            : <span style={{ display: 'inline-block', inlineSize: '4rem', blockSize: '2rem', background: 'var(--surface-2)', outline: 'var(--ring-width) solid var(--focus)', outlineOffset: 'var(--ring-offset)' }} />,
        }))}
      />}
      {category !== 'Border and ring' && <TokenTable
        caption="Shadow"
        rows={tokens.shadow.tokens.map(t => ({
          name: t.name, cssVar: `--${t.name}`, usage: t.usage,
          specimen: <span style={{ display: 'inline-block', inlineSize: '5rem', blockSize: '3rem', background: 'var(--surface)', boxShadow: `var(--${t.name})`, borderRadius: 'var(--radius)' }} />,
        }))}
      />}
    </div>
  ),
});
