import preview from '@abmex/storybook/preview';
import { ListLayout as ListLayoutDocs } from '../../contract/__tests__/parts/Reexports';
import { ListBox } from '../ListBox/ListBox';
import { ListLayout, Virtualizer } from './index';

const lines = Array.from({ length: 300 }, (_, index) => ({ id: index + 1, name: `Log line ${index + 1}` }));

// ListLayout is a class, not a component: it is passed to Virtualizer as `layout`, and the
// controls are its `layoutOptions`.
// `block p-0`: the ListBox recipe is a padded flex column; a flex container would shrink the layout's
// full-height sizer to the viewport, so the list could not scroll.
// Item counts are modest because the jsdom story checks (axe, server render) render every item:
// jsdom has no layout, so nothing is virtualized there.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Virtualizer/ListLayout',
  component: ListLayoutDocs,
  args: { rowSize: 32, gap: 2, padding: 4 },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    rowSize: { control: { type: 'number', min: 24, max: 96 } },
    gap: { control: { type: 'number', min: 0, max: 24 } },
    padding: { control: { type: 'number', min: 0, max: 24 } },
  },
  parameters: { docs: { source: { type: 'code' } } },
});

/** A virtualized ListBox of 300 rows of a fixed size. */
export const Default = meta.story({
  render: (args) => (
    <Virtualizer layout={ListLayout} layoutOptions={args}>
      <ListBox aria-label="Log lines" items={lines} selectionMode="single" className="block h-64 p-0 max-w-80 border border-border rounded-base">
        {(line) => <ListBox.Item id={line.id}>{line.name}</ListBox.Item>}
      </ListBox>
    </Virtualizer>
  ),
});
