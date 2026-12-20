import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { SharedElementTransition as SharedElementTransitionDocs } from '../../contract/__tests__/parts/Reexports';
import { Button } from '../Button/Button';
import { SharedElement, SharedElementTransition } from './index';

const views = ['Day', 'Week', 'Month'];

// SharedElementTransition renders no element: it is the scope in which the SharedElements named
// `selected-view` are one element, so the highlight slides from the old button to the new one.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SharedElementTransition',
  component: SharedElementTransitionDocs,
  args: { children: undefined },
  argTypes: { children: { control: false } },
  parameters: { docs: { source: { type: 'code' } } },
});

/** Press another view: the highlight moves to it instead of jumping. */
export const Default = meta.story({
  render: () => {
    const [selected, setSelected] = useState('Week');
    return (
      <SharedElementTransition>
        <div className="inline-flex gap-1 rounded-base border border-border p-1">
          {views.map((view) => (
            <Button key={view} variant="ghost" aria-pressed={view === selected} onPress={() => setSelected(view)} className="relative">
              {view === selected && (
                <SharedElement
                  name="selected-view"
                  className="absolute inset-0 rounded-base bg-primary/20 transition-[translate,width,height] duration-base motion-reduce:transition-none"
                />
              )}
              <span className="relative">{view}</span>
            </Button>
          ))}
        </div>
      </SharedElementTransition>
    );
  },
});
