import preview from '@abmex/storybook/preview';
import { ExternalLinkGlyph as ExternalLinkGlyphDocs } from '../../contract/__tests__/parts/Glyph';
import { ExternalLinkGlyph } from './index';

// A glyph is decorative: it is aria-hidden and takes its size from `className` and its colour from the text colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph/ExternalLinkGlyph',
  component: ExternalLinkGlyphDocs,
  args: { className: 'size-8 text-fg', unstyled: false },
  argTypes: { className: { control: 'text' }, style: { control: false } },
  render: (args) => <ExternalLinkGlyph {...args} />,
});

export const Default = meta.story({});
