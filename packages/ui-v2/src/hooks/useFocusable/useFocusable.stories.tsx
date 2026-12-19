import preview from '@abmex/storybook/preview';
import { useRef } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { useFocusable, type FocusableOptions } from '.';

type UseFocusableDemoProps = Pick<FocusableOptions, 'isDisabled' | 'excludeFromTabOrder' | 'autoFocus' | 'onFocus' | 'onBlur' | 'onKeyDown'>;

/** Calls useFocusable on a span, which makes it focusable and gives it focus and keyboard events. */
function UseFocusableDemo(options: UseFocusableDemoProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { focusableProps } = useFocusable(options, ref);
  return (
    <div className="flex flex-col items-start gap-2">
      <span {...focusableProps} ref={ref} role="button" aria-disabled={options.isDisabled || undefined} className="rounded-base border border-border bg-surface-2 px-4 py-2 text-fg">
        A focusable span
      </span>
      <Text as="output" tone="muted" className="font-mono text-sm">tabIndex: {String(focusableProps.tabIndex ?? 'none')}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useFocusable',
  component: UseFocusableDemo,
  args: { isDisabled: false, excludeFromTabOrder: false, autoFocus: false, onFocus: fn(), onBlur: fn(), onKeyDown: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`useFocusable` makes an element focusable, supports `autoFocus` and `excludeFromTabOrder`, and combines useFocus and useKeyboard. It has no React Aria page of its own; see [useFocus](https://react-aria.adobe.com/useFocus) and [useKeyboard](https://react-aria.adobe.com/useKeyboard).',
      },
    },
  },
});

export const Default = meta.story({});
