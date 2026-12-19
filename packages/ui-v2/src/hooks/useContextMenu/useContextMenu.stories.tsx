import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { useContextMenu, type ContextMenuProps } from '.';

type UseContextMenuDemoProps = Pick<ContextMenuProps, 'onContextMenu'>;

/** Calls useContextMenu on a box and shows where the last context menu was requested. */
function UseContextMenuDemo({ onContextMenu }: UseContextMenuDemoProps) {
  const [last, setLast] = useState('no request yet');
  const { contextMenuProps } = useContextMenu({ onContextMenu: (e) => { setLast(`requested at ${Math.round(e.x)}, ${Math.round(e.y)}`); onContextMenu?.(e); } });
  return (
    <div className="flex flex-col items-start gap-2">
      <div {...contextMenuProps} role="button" tabIndex={0} className="rounded-base border border-border bg-surface-2 px-4 py-2 text-fg select-none">
        Right-click, long-press, or focus and press Shift+F10
      </div>
      <Text as="output" tone="muted" className="font-mono text-sm">{last}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useContextMenu',
  component: UseContextMenuDemo,
  args: { onContextMenu: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`useContextMenu` reports a request for a context menu from a right click, a touch long press or the keyboard, with the position to open the menu at. [React Aria: useContextMenu](https://react-aria.adobe.com/useContextMenu)',
      },
    },
  },
});

export const Default = meta.story({});
