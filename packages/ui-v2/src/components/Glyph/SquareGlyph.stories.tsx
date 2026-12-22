import preview from '@abmex/storybook/preview';
import { SquareGlyph as SquareGlyphDocs } from '../../contract/__tests__/parts/Glyph';
import { SquareGlyph } from './index';

// A glyph is decorative: it is aria-hidden and takes its size from `className` and its colour from the text colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph/SquareGlyph',
  component: SquareGlyphDocs,
  args: { className: 'size-8 text-fg', unstyled: false },
  argTypes: { className: { control: 'text' }, style: { control: false } },
  render: (args) => <SquareGlyph {...args} />,
});

export const Default = meta.story({});
