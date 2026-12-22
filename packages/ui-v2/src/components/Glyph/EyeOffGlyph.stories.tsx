import preview from '@abmex/storybook/preview';
import { EyeOffGlyph as EyeOffGlyphDocs } from '../../contract/__tests__/parts/Glyph';
import { EyeOffGlyph } from './index';

// A glyph is decorative: it is aria-hidden and takes its size from `className` and its colour from the text colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph/EyeOffGlyph',
  component: EyeOffGlyphDocs,
  args: { className: 'size-8 text-fg', unstyled: false },
  argTypes: { className: { control: 'text' }, style: { control: false } },
  render: (args) => <EyeOffGlyph {...args} />,
});

export const Default = meta.story({});
