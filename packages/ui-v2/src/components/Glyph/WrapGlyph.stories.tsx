import preview from '@abmex/storybook/preview';
import { WrapGlyph as WrapGlyphDocs } from '../../contract/__tests__/parts/Glyph';
import { WrapGlyph } from './index';

// A glyph is decorative: it is aria-hidden and takes its size from `className` and its colour from the text colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph/WrapGlyph',
  component: WrapGlyphDocs,
  args: { className: 'size-8 text-fg', unstyled: false },
  argTypes: { className: { control: 'text' }, style: { control: false } },
  render: (args) => <WrapGlyph {...args} />,
});

export const Default = meta.story({});
