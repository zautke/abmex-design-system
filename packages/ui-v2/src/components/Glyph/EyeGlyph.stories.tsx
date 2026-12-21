import preview from '@abmex/storybook/preview';
import { EyeGlyph as EyeGlyphDocs } from '../../contract/__tests__/parts/Glyph';
import { EyeGlyph } from './index';

// A glyph is decorative: it is aria-hidden and takes its size from `className` and its colour from the text colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph/EyeGlyph',
  component: EyeGlyphDocs,
  args: { className: 'size-8 text-fg', unstyled: false },
  argTypes: { className: { control: 'text' }, style: { control: false } },
  render: (args) => <EyeGlyph {...args} />,
});

export const Default = meta.story({});
