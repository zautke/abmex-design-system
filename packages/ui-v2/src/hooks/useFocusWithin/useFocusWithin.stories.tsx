import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { useFocusWithin, type FocusWithinProps } from '.';

type UseFocusWithinDemoProps = Pick<FocusWithinProps, 'isDisabled' | 'onFocusWithin' | 'onBlurWithin' | 'onFocusWithinChange'>;

/** Calls useFocusWithin on a group of two inputs and shows whether focus is anywhere inside it. */
function UseFocusWithinDemo({ onFocusWithinChange, ...options }: UseFocusWithinDemoProps) {
  const [within, setWithin] = useState(false);
  const { focusWithinProps } = useFocusWithin({ ...options, onFocusWithinChange: (isWithin) => { setWithin(isWithin); onFocusWithinChange?.(isWithin); } });
  return (
    <div className="flex flex-col items-start gap-2">
      <div {...focusWithinProps} role="group" aria-label="Name" data-focus-within={within || undefined} className="flex gap-2 rounded-base border border-border p-3 data-focus-within:border-primary">
        <input aria-label="First name" placeholder="First name" className="rounded-field border border-border bg-surface px-3 py-1 text-fg" />
        <input aria-label="Last name" placeholder="Last name" className="rounded-field border border-border bg-surface px-3 py-1 text-fg" />
      </div>
      <Text as="output" tone="muted" className="font-mono text-sm">focus within: {String(within)}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useFocusWithin',
  component: UseFocusWithinDemo,
  args: { isDisabled: false, onFocusWithin: fn(), onBlurWithin: fn(), onFocusWithinChange: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`useFocusWithin` handles focus events for an element and its descendants: moving focus between the two inputs does not end "focus within". [React Aria: useFocusWithin](https://react-aria.adobe.com/useFocusWithin)',
      },
    },
  },
});

export const Default = meta.story({});
