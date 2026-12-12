import preview from '@abmex/storybook/preview';
import { Size } from 'react-aria-components/Virtualizer'; // AUDIT-MERGE: import from @abmex/ui-v2
import { GridLayout as GridLayoutDocs } from '../../contract/__tests__/parts/Reexports';
import { ListBox } from '../ListBox/ListBox';
import { GridLayout, Virtualizer } from './index';

const photos = Array.from({ length: 300 }, (_, index) => ({ id: index + 1, name: `Photo ${index + 1}` }));

// GridLayout is a class, not a component: it is passed to Virtualizer as `layout`, and the
// controls are its `layoutOptions`. Item sizes are React Aria's Size objects, in CSS pixels.
// `block p-0`: the ListBox recipe is a padded flex column; a flex container would shrink the layout's
// full-height sizer to the viewport, so the list could not scroll.
// Item counts are modest because the jsdom story checks (axe, server render) render every item:
// jsdom has no layout, so nothing is virtualized there.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Virtualizer/GridLayout',
  component: GridLayoutDocs,
  args: { maxColumns: 4, maxHorizontalSpace: 24, preserveAspectRatio: false },
  argTypes: {
    maxColumns: { control: { type: 'number', min: 1, max: 8 } },
    maxHorizontalSpace: { control: { type: 'number', min: 8, max: 64 } },
    minItemSize: { control: false },
    maxItemSize: { control: false },
    minSpace: { control: false },
    direction: { control: 'inline-radio', options: ['ltr', 'rtl'] },
  },
  parameters: { docs: { source: { type: 'code' } } },
});

/** A virtualized grid ListBox of 300 equal-sized items, in as many columns as fit (at most `maxColumns`). */
export const Default = meta.story({
  render: (args) => (
    <Virtualizer layout={GridLayout} layoutOptions={{ minItemSize: new Size(96, 64), maxItemSize: new Size(160, 96), minSpace: new Size(8, 8), ...args }}>
      <ListBox aria-label="Photos" items={photos} layout="grid" selectionMode="multiple" className="block h-64 p-0 max-w-xl border border-border rounded-base">
        {(photo) => (
          <ListBox.Item id={photo.id} className="justify-center border border-border">
            {photo.name}
          </ListBox.Item>
        )}
      </ListBox>
    </Virtualizer>
  ),
});
