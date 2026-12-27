import preview from '@abmex/storybook/preview';
import { MessageSquareGlyph as MessageSquareGlyphDocs } from '../../contract/__tests__/parts/Glyph';
import { MessageSquareGlyph } from './index';

// A glyph is decorative: it is aria-hidden and takes its size from `className` and its colour from the text colour.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph/MessageSquareGlyph',
  component: MessageSquareGlyphDocs,
  args: { className: 'size-8 text-fg', unstyled: false },
  argTypes: { className: { control: 'text' }, style: { control: false } },
  render: (args) => <MessageSquareGlyph {...args} />,
});

export const Default = meta.story({});
