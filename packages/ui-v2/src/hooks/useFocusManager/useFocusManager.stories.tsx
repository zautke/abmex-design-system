import preview from '@abmex/storybook/preview';
import { FocusScope } from 'react-aria/FocusScope';
import type { KeyboardEvent } from 'react';
import { Button } from '../../components/Button';
import { Text } from '../../components/Text';
import { useFocusManager } from '.';

interface UseFocusManagerDemoProps {
  /** Wrap from the last button to the first and back. @default true */
  wrap?: boolean;
  /** Number of buttons in the toolbar. @default 4 */
  count?: number;
}

/** One toolbar button: arrow keys move focus through the scope with useFocusManager. */
function ToolbarButton({ label, wrap }: { label: string; wrap: boolean }) {
  const focusManager = useFocusManager();
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') focusManager?.focusNext({ wrap });
    else if (e.key === 'ArrowLeft') focusManager?.focusPrevious({ wrap });
    else if (e.key === 'Home') focusManager?.focusFirst();
    else if (e.key === 'End') focusManager?.focusLast();
  };
  return <Button variant="outline" size="sm" onKeyDown={onKeyDown}>{label}</Button>;
}

/** A FocusScope of buttons that each call useFocusManager to move focus with the arrow keys. */
function UseFocusManagerDemo({ wrap = true, count = 4 }: UseFocusManagerDemoProps) {
  return (
    <div className="flex flex-col items-start gap-2">
      <div role="toolbar" aria-label="Formatting" className="flex gap-2">
        <FocusScope>
          {Array.from({ length: count }, (_, i) => <ToolbarButton key={i} label={`Button ${i + 1}`} wrap={wrap} />)}
        </FocusScope>
      </div>
      <Text tone="muted" size="sm">Focus a button, then use Left, Right, Home and End.</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useFocusManager',
  component: UseFocusManagerDemo,
  args: { wrap: true, count: 4 },
  argTypes: { count: { control: { type: 'number', min: 2, max: 8 } } },
  parameters: {
    docs: {
      description: {
        component:
          '`useFocusManager` returns the focus manager of the nearest `FocusScope`, with `focusNext`, `focusPrevious`, `focusFirst` and `focusLast`, for arrow-key navigation inside a group. [React Aria: FocusScope](https://react-aria.adobe.com/FocusScope)',
      },
    },
  },
});

export const Default = meta.story({});
