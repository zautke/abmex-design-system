import preview from '@abmex/storybook/preview';
import type { ReactElement } from 'react';
import { Virtualizer as VirtualizerDocs } from '../../contract/__tests__/parts/Reexports';
import { ListBox } from '../ListBox/ListBox';
import { ListLayout, Virtualizer, type ListLayoutOptions, type VirtualizerProps } from './index';

const lines = Array.from({ length: 300 }, (_, index) => ({ id: index + 1, name: `Log line ${index + 1}` }));

// Virtualizer renders no styled element: it renders only the visible items of the ABMEX
// collection inside it. The collection has a height (h-64) to scroll in. Each layout has its own
// entry below this one. Layout sizes are CSS pixels, the unit React Aria's layouts measure in.
// `block p-0`: the ListBox recipe is a padded flex column; a flex container would shrink the layout's
// full-height sizer to the viewport, so the list could not scroll.
// Item counts are modest because the jsdom story checks (axe, server render) render every item:
// jsdom has no layout, so nothing is virtualized there.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Virtualizer',
  component: VirtualizerDocs as (props: VirtualizerProps<ListLayoutOptions>) => ReactElement | null,
  args: { children: undefined, layout: ListLayout, layoutOptions: { rowSize: 32, padding: 4 }, shouldObserveItemSize: false },
  argTypes: { layoutOptions: { control: 'object' }, layout: { control: false }, children: { control: false } },
  parameters: { docs: { source: { type: 'code' } } },
});

/** 300 items; scroll the list and inspect it: only the rows in view are in the DOM. */
export const Default = meta.story({
  render: (args) => (
    <Virtualizer layout={ListLayout} layoutOptions={args.layoutOptions} shouldObserveItemSize={args.shouldObserveItemSize}>
      <ListBox aria-label="Log lines" items={lines} selectionMode="single" className="block h-64 p-0 max-w-80 border border-border rounded-base">
        {(line) => <ListBox.Item id={line.id}>{line.name}</ListBox.Item>}
      </ListBox>
    </Virtualizer>
  ),
});
