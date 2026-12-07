import scale from '../../../../packages/themes/src/scale.tokens.json';
import preview from '../../.storybook/preview';
import { TokenTable, page } from './TokenTable';

const opacities = Object.keys(scale).filter(name => name.startsWith('opacity-'));

const meta = preview.meta({ title: 'ABMEX/Tokens/Opacity', parameters: { layout: 'fullscreen' } });

export const Opacity = meta.story({
  render: () => (
    <div style={page}>
      <TokenTable
        caption="Opacity"
        rows={opacities.map(name => ({
          name, cssVar: `--${name}`,
          specimen: (
            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', inlineSize: '8rem', blockSize: '2.5rem', background: 'var(--primary)', color: 'var(--primary-fg)', opacity: `var(--${name})` }}>
              {name.replace('opacity-', '')}
            </span>
          ),
        }))}
      />
    </div>
  ),
});
