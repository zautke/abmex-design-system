import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { useKeyboard, type KeyboardHookProps } from '.';

type UseKeyboardDemoProps = Pick<KeyboardHookProps, 'isDisabled' | 'onKeyDown' | 'onKeyUp'>;

/** Calls useKeyboard on an input and shows the last key pressed and released. */
function UseKeyboardDemo({ onKeyDown, onKeyUp, ...options }: UseKeyboardDemoProps) {
  const [log, setLog] = useState('no key yet');
  const { keyboardProps } = useKeyboard({
    ...options,
    onKeyDown: (e) => { setLog(`key down: ${e.key}`); e.continuePropagation(); onKeyDown?.(e); },
    onKeyUp: (e) => { setLog(`key up: ${e.key}`); e.continuePropagation(); onKeyUp?.(e); },
  });
  return (
    <div className="flex flex-col items-start gap-2">
      <input {...keyboardProps} aria-label="Type here" placeholder="Type here" className="rounded-field border border-border bg-surface px-3 py-1 text-fg" />
      <Text as="output" tone="muted" className="font-mono text-sm">{log}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useKeyboard',
  component: UseKeyboardDemo,
  args: { isDisabled: false, onKeyDown: fn(), onKeyUp: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`useKeyboard` handles keyboard events on the target. Unlike DOM events, a handled event stops propagating unless the handler calls `continuePropagation()`, as this demo does so typing still works. [React Aria: useKeyboard](https://react-aria.adobe.com/useKeyboard)',
      },
    },
  },
});

export const Default = meta.story({});
