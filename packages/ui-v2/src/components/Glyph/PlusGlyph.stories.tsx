import preview from '@abmex/storybook/preview';
import { PlusGlyph as PlusGlyphDocs } from '../../contract/__tests__/parts/Glyph';
import { PlusGlyph } from './index';

// A glyph is decorative: it is aria-hidden and takes its size from `className` and its colour from the text colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph/PlusGlyph',
  component: PlusGlyphDocs,
  args: { className: 'size-8 text-fg', unstyled: false },
  argTypes: { className: { control: 'text' }, style: { control: false } },
  render: (args) => <PlusGlyph {...args} />,
});

export const Default = meta.story({});
