import preview from '@abmex/storybook/preview';
import { ArrowUpGlyph, EyeGlyph, EyeOffGlyph, ExternalLinkGlyph, Glyph, MessageSquareGlyph, MoreVerticalGlyph, PencilGlyph, PlusGlyph, SearchGlyph, SquareGlyph, TrashGlyph, XGlyph, WrapGlyph, ColumnsGlyph, CopyGlyph, CheckGlyph, ExpandGlyph, CollapseGlyph, HashGlyph } from './index';

// Glyph is the base: any SVG shapes on a 24x24 grid. The ready-made glyphs below are documented under Glyph/<Name>.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Glyph',
  component: Glyph,
  args: { className: 'size-8 text-fg', unstyled: false, strokeWidth: 2, children: <path d="M4 12h16M12 4v16" /> },
  argTypes: { className: { control: 'text' }, style: { control: false }, children: { control: false }, strokeWidth: { control: { type: 'number', min: 1, max: 4, step: 0.5 } } },
});

export const Default = meta.story({});

export const Set = meta.story({
  // The ready-made glyphs draw their own shapes and take no children.
  render: ({ children: _shapes, ...args }) => (
    <div className="flex flex-wrap gap-4 text-fg">
      {[XGlyph, PlusGlyph, SearchGlyph, PencilGlyph, TrashGlyph, MoreVerticalGlyph, MessageSquareGlyph, EyeGlyph, EyeOffGlyph, ExternalLinkGlyph, ArrowUpGlyph, SquareGlyph, WrapGlyph, ColumnsGlyph, CopyGlyph, CheckGlyph, ExpandGlyph, CollapseGlyph, HashGlyph].map((Item) => (
        <Item key={Item.name} {...args} />
      ))}
    </div>
  ),
});
