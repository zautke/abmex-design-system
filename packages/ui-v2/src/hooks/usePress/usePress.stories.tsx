import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { usePress, type PressHookProps } from '.';

type UsePressDemoProps = Pick<PressHookProps, 'isDisabled' | 'preventFocusOnPress' | 'shouldCancelOnPointerExit' | 'allowTextSelectionOnPress' | 'onPress'>;

/** Calls usePress on a div and shows whether it is pressed and how many presses it has seen. */
function UsePressDemo({ onPress, ...options }: UsePressDemoProps) {
  const [count, setCount] = useState(0);
  const { pressProps, isPressed } = usePress({ ...options, onPress: (e) => { setCount((n) => n + 1); onPress?.(e); } });
  return (
    <div className="flex flex-col items-start gap-2">
      <div
        {...pressProps}
        role="button"
        tabIndex={options.isDisabled ? undefined : 0}
        aria-disabled={options.isDisabled || undefined}
        data-pressed={isPressed || undefined}
        className="rounded-base border border-border bg-surface-2 px-4 py-2 text-fg select-none data-pressed:bg-surface-3"
      >
        Press me
      </div>
      <Text as="output" tone="muted" className="font-mono text-sm">
        {isPressed ? 'pressed' : 'not pressed'}, {count} {count === 1 ? 'press' : 'presses'}
      </Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/usePress',
  component: UsePressDemo,
  args: { isDisabled: false, preventFocusOnPress: false, shouldCancelOnPointerExit: false, allowTextSelectionOnPress: false, onPress: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`usePress` handles press interactions across mouse, touch, keyboard and screen readers, and normalises them into press start, end and press events with an `isPressed` state. Press the box with a pointer, or focus it and press Enter or Space. [React Aria: usePress](https://react-aria.adobe.com/usePress)',
      },
    },
  },
});

export const Default = meta.story({});
