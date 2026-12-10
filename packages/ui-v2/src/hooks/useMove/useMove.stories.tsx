import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import type { MoveEvents } from 'react-aria/useMove';
import { useMove } from '.';

interface UseMoveDemoProps extends MoveEvents {
  /** Percent moved per keyboard step (arrow keys report a delta of one pixel). @default 5 */
  step?: number;
}

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/** Calls useMove on a thumb in a track; drag it, or focus it and use the arrow keys. */
function UseMoveDemo({ step = 5, onMove, ...events }: UseMoveDemoProps) {
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [moving, setMoving] = useState(false);
  const { moveProps } = useMove({
    ...events,
    onMoveStart: (e) => { setMoving(true); events.onMoveStart?.(e); },
    onMoveEnd: (e) => { setMoving(false); events.onMoveEnd?.(e); },
    onMove: (e) => {
      const scale = e.pointerType === 'keyboard' ? step : 0.5;
      setPosition((p) => ({ x: clamp(p.x + e.deltaX * scale), y: clamp(p.y + e.deltaY * scale) }));
      onMove?.(e);
    },
  });
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="relative h-40 w-64 rounded-base border border-border bg-surface-2">
        <div
          {...moveProps}
          role="button"
          tabIndex={0}
          aria-label="Move me"
          data-moving={moving || undefined}
          className="absolute size-6 -translate-1/2 rounded-full bg-primary touch-none data-moving:bg-primary-hover"
          style={{ left: `${position.x}%`, top: `${position.y}%` }}
        />
      </div>
      <Text as="output" tone="muted" className="font-mono text-sm">
        x {Math.round(position.x)}%, y {Math.round(position.y)}%{moving ? ', moving' : ''}
      </Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useMove',
  component: UseMoveDemo,
  args: { step: 5, onMoveStart: fn(), onMove: fn(), onMoveEnd: fn() },
  argTypes: { step: { control: { type: 'number', min: 1, max: 25 } } },
  parameters: {
    docs: {
      description: {
        component:
          '`useMove` handles move interactions across mouse, touch and keyboard: it reports the distance moved since the last event, so a slider thumb or a colour-area handle can follow the pointer or the arrow keys. [React Aria: useMove](https://react-aria.adobe.com/useMove)',
      },
    },
  },
});

export const Default = meta.story({});
