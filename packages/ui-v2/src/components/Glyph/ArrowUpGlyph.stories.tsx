import preview from '@abmex/storybook/preview';
import { ArrowUpGlyph as ArrowUpGlyphDocs } from '../../contract/__tests__/parts/Glyph';
import { ArrowUpGlyph } from './index';

// A glyph is decorative: it is aria-hidden and takes its size from `className` and its colour from the text colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph/ArrowUpGlyph',
  component: ArrowUpGlyphDocs,
  args: { className: 'size-8 text-fg', unstyled: false },
  argTypes: { className: { control: 'text' }, style: { control: false } },
  render: (args) => <ArrowUpGlyph {...args} />,
});

export const Default = meta.story({});
