import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { useFocus, type FocusProps } from '.';

type UseFocusDemoProps = Pick<FocusProps<HTMLInputElement>, 'isDisabled' | 'onFocus' | 'onBlur' | 'onFocusChange'>;

/** Calls useFocus on an input and shows its focus state and how often it received focus. */
function UseFocusDemo({ onFocusChange, ...options }: UseFocusDemoProps) {
  const [focused, setFocused] = useState(false);
  const [count, setCount] = useState(0);
  const { focusProps } = useFocus<HTMLInputElement>({
    ...options,
    onFocusChange: (isFocused) => {
      setFocused(isFocused);
      if (isFocused) setCount((n) => n + 1);
      onFocusChange?.(isFocused);
    },
  });
  return (
    <div className="flex flex-col items-start gap-2">
      <input {...focusProps} aria-label="Focus target" placeholder="Focus me" className="rounded-field border border-border bg-surface px-3 py-1 text-fg" />
      <Text as="output" tone="muted" className="font-mono text-sm">{focused ? 'focused' : 'blurred'}, focused {count} times</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useFocus',
  component: UseFocusDemo,
  args: { isDisabled: false, onFocus: fn(), onBlur: fn(), onFocusChange: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`useFocus` handles focus events for the element itself, not its children (see useFocusWithin for that). [React Aria: useFocus](https://react-aria.adobe.com/useFocus)',
      },
    },
  },
});

export const Default = meta.story({});
