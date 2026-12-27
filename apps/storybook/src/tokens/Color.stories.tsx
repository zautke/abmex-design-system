import tokens from '@abmex/themes/phosphor/tokens.json';
import preview from '../../.storybook/preview';
import { TokenTable, page } from './TokenTable';

// Role names and their use come from the built token data; swatches read the
// custom property, so the mode and family toolbars re-colour them.
const roles = tokens.color.tokens;
const groups: [string, (name: string) => boolean][] = [
  ['Neutrals', n => /^(bg|surface|overlay|field|border|fg)/.test(n)],
  ['Intents', n => /^(primary|danger|success|warning|info|emphasis)/.test(n)],
  ['Utility and charts', n => /^(focus|link|selection|code-bg|code-string|scrollbar|chart|backdrop)/.test(n)],
];

const swatch = (name: string) => (
  <span style={{ display: 'inline-block', inlineSize: '3rem', blockSize: '1.75rem', background: `var(--${name})`, border: 'var(--border-width) solid var(--border-strong)', borderRadius: 'var(--radius)' }} />
);

const meta = preview.meta({
  title: 'ABMEX/Tokens/Color',
  parameters: {
    layout: 'fullscreen',
    // The rendered token tables run to hundreds of lines of generated JSX; the story's own source is the code to read.
    docs: { source: { type: 'code' } },
  },
});

export const Roles = meta.story({
  args: { category: 'All' },
  argTypes: { category: { control: 'select', options: ['All', ...groups.map(([caption]) => caption)], description: 'Show one category of role tokens' } },
  render: ({ category }) => (
    <div style={page}>
      {groups.filter(([caption]) => category === 'All' || caption === category).map(([caption, match]) => (
        <TokenTable key={caption} caption={caption} rows={roles.filter(t => match(t.name)).map(t => ({ name: t.name, cssVar: `--${t.name}`, specimen: swatch(t.name), usage: t.usage }))} />
      ))}
    </div>
  ),
});

export const TextOnSurfaces = meta.story({
  args: { specimen: '' },
  argTypes: { specimen: { control: 'text', description: 'Specimen text; empty shows each foreground token name' } },
  render: ({ specimen }) => (
    <div style={{ ...page, gridTemplateColumns: 'repeat(auto-fill, minmax(14rem, 1fr))' }}>
      {['bg', 'surface', 'surface-2', 'surface-3', 'overlay', 'field'].map(ground => (
        <div key={ground} style={{ background: `var(--${ground})`, border: 'var(--border-width) solid var(--border)', padding: 'calc(var(--spacing) * 4)', display: 'grid', gap: 'var(--spacing)' }}>
          <code style={{ color: 'var(--fg-muted)' }}>--{ground}</code>
          {['fg-strong', 'fg', 'fg-sage', 'fg-muted', 'fg-disabled'].map(fg => <span key={fg} style={{ color: `var(--${fg})` }}>{specimen || `--${fg}`}</span>)}
        </div>
      ))}
    </div>
  ),
});
