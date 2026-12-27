import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { useLongPress, type LongPressProps } from '.';

type UseLongPressDemoProps = Pick<LongPressProps, 'isDisabled' | 'threshold' | 'accessibilityDescription' | 'onLongPressStart' | 'onLongPressEnd' | 'onLongPress'>;

/** Calls useLongPress on a button and shows how far the long press got. */
function UseLongPressDemo({ onLongPressStart, onLongPressEnd, onLongPress, ...options }: UseLongPressDemoProps) {
  const [status, setStatus] = useState('idle');
  const { longPressProps } = useLongPress({
    ...options,
    onLongPressStart: (e) => { setStatus('holding'); onLongPressStart?.(e); },
    onLongPressEnd: (e) => { setStatus((s) => (s === 'long press' ? s : 'released early')); onLongPressEnd?.(e); },
    onLongPress: (e) => { setStatus('long press'); onLongPress?.(e); },
  });
  return (
    <div className="flex flex-col items-start gap-2">
      <button {...longPressProps} type="button" disabled={options.isDisabled} className="rounded-base border border-border bg-surface-2 px-4 py-2 text-fg select-none">
        Press and hold
      </button>
      <Text as="output" tone="muted" className="font-mono text-sm">{status}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useLongPress',
  component: UseLongPressDemo,
  args: { isDisabled: false, threshold: 500, accessibilityDescription: 'Long press to activate', onLongPressStart: fn(), onLongPressEnd: fn(), onLongPress: fn() },
  argTypes: { threshold: { control: { type: 'number', min: 100, max: 3000, step: 100 } } },
  parameters: {
    docs: {
      description: {
        component:
          '`useLongPress` handles long press interactions with a pointer, and with the keyboard (Alt + Arrow Down) for parity; `threshold` is the hold time in milliseconds and `accessibilityDescription` tells screen reader users the gesture exists. [React Aria: useLongPress](https://react-aria.adobe.com/useLongPress)',
      },
    },
  },
});

export const Default = meta.story({});
