import tokens from '@abmex/themes/phosphor/tokens.json';
import preview from '../../.storybook/preview';
import { TokenTable, page } from './TokenTable';

const { families, groups } = tokens.type;

const meta = preview.meta({ title: 'ABMEX/Tokens/Typography', parameters: { layout: 'fullscreen' } });

export const Families = meta.story({
  render: () => (
    <div style={page}>
      <TokenTable
        caption="Font families"
        rows={Object.keys(families).map(key => ({
          name: key,
          cssVar: `--font-${key}`,
          specimen: <span style={{ fontFamily: `var(--font-${key})`, fontSize: '1.25rem', color: 'var(--fg-strong)' }}>Quiet instruments 0123</span>,
        }))}
      />
    </div>
  ),
});

// Each style is rendered from its token data (size, line height, weight, tracking).
export const Scale = meta.story({
  render: () => (
    <div style={page}>
      {groups.map(group => (
        <section key={group.name} style={{ display: 'grid', gap: 'calc(var(--spacing) * 4)' }}>
          <h2 style={{ margin: 0, fontSize: '0.75rem', color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{group.name}</h2>
          {group.styles.map(style => (
            <div key={style.name} style={{ display: 'grid', gridTemplateColumns: '12rem 1fr', gap: 'calc(var(--spacing) * 4)', alignItems: 'baseline', borderBlockEnd: '1px solid var(--border)', paddingBlockEnd: 'calc(var(--spacing) * 3)' }}>
              <div style={{ display: 'grid', gap: 'var(--spacing)', color: 'var(--fg-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                <span style={{ color: 'var(--fg-strong)' }}>{style.name}</span>
                <span>{style.fontSize} / {style.lineHeight} · {style.fontWeight}</span>
              </div>
              <div>
                <div style={{ fontFamily: `var(--font-${style.family || group.family})`, fontSize: style.fontSize, lineHeight: style.lineHeight, fontWeight: Number(style.fontWeight), letterSpacing: style.letterSpacing, fontStyle: style.fontStyle, color: 'var(--fg-strong)' }}>
                  {style.sample || 'The quick brown fox jumps over the lazy dog'}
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
