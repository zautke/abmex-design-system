import preview from '@abmex/storybook/preview';
import { XGlyph as XGlyphDocs } from '../../contract/__tests__/parts/Glyph';
import { XGlyph } from './index';

// A glyph is decorative: it is aria-hidden and takes its size from `className` and its colour from the text colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph/XGlyph',
  component: XGlyphDocs,
  args: { className: 'size-8 text-fg', unstyled: false },
  argTypes: { className: { control: 'text' }, style: { control: false } },
  render: (args) => <XGlyph {...args} />,
});

export const Default = meta.story({});
