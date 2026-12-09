import scale from '../../../../packages/themes/src/scale.tokens.json';
import preview from '../../.storybook/preview';
import { TokenTable, page } from './TokenTable';

const opacities = Object.keys(scale).filter(name => name.startsWith('opacity-'));

const meta = preview.meta({ title: 'ABMEX/Tokens/Opacity', parameters: { layout: 'fullscreen' } });

export const Opacity = meta.story({
  args: { filter: '', specimen: '' },
  argTypes: {
    filter: { control: 'text', description: 'Show only tokens whose name contains this text' },
    specimen: { control: 'text', description: 'Specimen text; empty shows each step\'s name' },
  },
  render: ({ filter, specimen }) => (
    <div style={page}>
      <TokenTable
        caption="Opacity"
        rows={opacities.filter(name => name.includes(filter)).map(name => ({
          name, cssVar: `--${name}`,
          specimen: (
            <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', inlineSize: '8rem', blockSize: '2.5rem', background: 'var(--primary)', color: 'var(--primary-fg)', opacity: `var(--${name})` }}>
              {specimen || name.replace('opacity-', '')}
            </span>
          ),
        }))}
      />
    </div>
  ),
});
