import preview from '@abmex/storybook/preview';
import { Size } from 'react-aria-components/Virtualizer'; // AUDIT-MERGE: import from @abmex/ui-v2
import { WaterfallLayout as WaterfallLayoutDocs } from '../../contract/__tests__/parts/Reexports';
import { ListBox } from '../ListBox/ListBox';
import { Virtualizer, WaterfallLayout } from './index';

const heights = ['h-16', 'h-24', 'h-32', 'h-20'];
const notes = Array.from({ length: 300 }, (_, index) => ({ id: index + 1, name: `Note ${index + 1}`, height: heights[(index * 7) % heights.length] }));

// WaterfallLayout is a class, not a component: it is passed to Virtualizer as `layout`, and the
// controls are its `layoutOptions`. Item sizes are React Aria's Size objects, in CSS pixels.
// `block p-0`: the ListBox recipe is a padded flex column; a flex container would shrink the layout's
// full-height sizer to the viewport, so the list could not scroll.
// Item counts are modest because the jsdom story checks (axe, server render) render every item:
// jsdom has no layout, so nothing is virtualized there.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Virtualizer/WaterfallLayout',
  component: WaterfallLayoutDocs,
  args: { maxColumns: 4, maxHorizontalSpace: 24 },
  argTypes: {
    maxColumns: { control: { type: 'number', min: 1, max: 8 } },
    maxHorizontalSpace: { control: { type: 'number', min: 8, max: 64 } },
    minItemSize: { control: false },
    maxItemSize: { control: false },
    minSpace: { control: false },
  },
  parameters: { docs: { source: { type: 'code' } } },
});

/** A virtualized grid ListBox of 300 items of differing heights: each goes to the shortest column. */
export const Default = meta.story({
  render: (args) => (
    <Virtualizer layout={WaterfallLayout} layoutOptions={{ minItemSize: new Size(96, 64), maxItemSize: new Size(160, 96), minSpace: new Size(8, 8), ...args }}>
      <ListBox aria-label="Notes" items={notes} layout="grid" selectionMode="multiple" className="block h-64 p-0 max-w-xl border border-border rounded-base">
        {(note) => (
          <ListBox.Item id={note.id} className={`items-start border border-border ${note.height}`}>
            {note.name}
          </ListBox.Item>
        )}
      </ListBox>
    </Virtualizer>
  ),
});
