import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { SharedElement as SharedElementDocs } from '../../contract/__tests__/parts/Reexports';
import { Button } from '../Button/Button';
import { SharedElement, SharedElementTransition } from './index';

const views = ['Day', 'Week', 'Month'];

// SharedElement renders only inside a SharedElementTransition; the controls drive the highlight
// of the selected view. It has no look of its own: `className` carries all of it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SharedElementTransition/SharedElement',
  component: SharedElementDocs,
  args: {
    name: 'selected-view',
    isVisible: true,
    className: 'absolute inset-0 rounded-base bg-primary/20 transition-[translate,width,height] duration-base motion-reduce:transition-none',
  },
  argTypes: { className: { control: 'text' }, style: { control: false }, children: { control: false }, render: { control: false } },
  parameters: { docs: { source: { type: 'code' } } },
});

/** Press another view: the SharedElement of the newly selected button starts where the old one was. */
export const Default = meta.story({
  render: (args) => {
    const [selected, setSelected] = useState('Week');
    return (
      <SharedElementTransition>
        <div className="inline-flex gap-1 rounded-base border border-border p-1">
          {views.map((view) => (
            <Button key={view} variant="ghost" aria-pressed={view === selected} onPress={() => setSelected(view)} className="relative">
              {view === selected && <SharedElement {...args} />}
              <span className="relative">{view}</span>
            </Button>
          ))}
        </div>
      </SharedElementTransition>
    );
  },
});
