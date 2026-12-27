import type { CSSProperties } from 'react';
import tokens from '@abmex/themes/phosphor/tokens.json';
import preview from '../../.storybook/preview';
import { TokenTable, page } from './TokenTable';

const { families, groups } = tokens.type;

const meta = preview.meta({
  title: 'ABMEX/Tokens/Typography',
  parameters: {
    layout: 'fullscreen',
    // The rendered token tables run to hundreds of lines of generated JSX; the story's own source is the code to read.
    docs: { source: { type: 'code' } },
  },
});

export const Families = meta.story({
  args: { specimen: 'Quiet instruments 0123' },
  argTypes: { specimen: { control: 'text', description: 'Specimen text set in each family' } },
  render: ({ specimen }) => (
    <div style={page}>
      <TokenTable
        caption="Font families"
        rows={Object.keys(families).map(key => ({
          name: key,
          cssVar: `--font-${key}`,
          specimen: <span style={{ fontFamily: `var(--font-${key})`, fontSize: '1.25rem', color: 'var(--fg-strong)' }}>{specimen}</span>,
        }))}
      />
    </div>
  ),
});

// Each style is rendered from its token data (size, line height, weight, tracking).
export const Scale = meta.story({
  args: { category: 'All', specimen: '' },
  argTypes: {
    category: { control: 'select', options: ['All', ...groups.map(group => group.name)], description: 'Show one group of type styles' },
    specimen: { control: 'text', description: 'Specimen text; empty shows each style\'s own sample' },
  },
  render: ({ category, specimen }) => (
    <div style={page}>
      {groups.filter(group => category === 'All' || group.name === category).map(group => (
        <section key={group.name} style={{ display: 'grid', gap: 'calc(var(--spacing) * 4)' }}>
          <h2 style={{ margin: 0, fontSize: '0.75rem', color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{group.name}</h2>
          {group.styles.map(style => (
            <div key={style.name} style={{ display: 'grid', gridTemplateColumns: '12rem 1fr', gap: 'calc(var(--spacing) * 4)', alignItems: 'baseline', borderBlockEnd: 'var(--border-width) solid var(--border)', paddingBlockEnd: 'calc(var(--spacing) * 3)' }}>
              <div style={{ display: 'grid', gap: 'var(--spacing)', color: 'var(--fg-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                <span style={{ color: 'var(--fg-strong)' }}>{style.name}</span>
                <span>{style.fontSize} / {style.lineHeight} · {style.fontWeight}</span>
              </div>
              <div>
                <div style={{ fontFamily: `var(--font-${style.family || group.family})`, fontSize: style.fontSize, lineHeight: style.lineHeight, fontWeight: style.fontWeight as CSSProperties['fontWeight'], letterSpacing: style.letterSpacing, fontStyle: style.fontStyle, color: 'var(--fg-strong)' }}>
                  {specimen || style.sample || 'The quick brown fox jumps over the lazy dog'}
                </div>
                <div style={{ color: 'var(--fg-muted)', fontSize: '0.75rem' }}>{style.usage}</div>
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  ),
});
