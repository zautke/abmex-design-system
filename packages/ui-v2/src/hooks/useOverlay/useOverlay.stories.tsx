import preview from '@abmex/storybook/preview';
import { useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { Text } from '../../components/Text';
import { useOverlay, type AriaOverlayProps } from '.';

type UseOverlayDemoProps = Pick<AriaOverlayProps, 'isDismissable' | 'shouldCloseOnBlur' | 'isKeyboardDismissDisabled'>;

function Panel({ onClose, ...props }: UseOverlayDemoProps & { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { overlayProps } = useOverlay({ ...props, isOpen: true, onClose }, ref);
  return (
    <div {...overlayProps} ref={ref} role="group" aria-label="Overlay panel" className="flex flex-col items-start gap-2 rounded-base border border-border bg-overlay p-4 text-fg shadow-overlay">
      <Text size="sm">Press Escape, click outside, or tab away (with shouldCloseOnBlur).</Text>
      <Button size="sm" variant="outline" onPress={onClose}>Close</Button>
    </div>
  );
}

/** A panel that calls the deprecated useOverlay: it closes on Escape, on an outside click when isDismissable, and on blur when shouldCloseOnBlur. */
function UseOverlayDemo(props: UseOverlayDemoProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-start gap-2">
      <Button onPress={() => setOpen(true)}>Open panel</Button>
      <Text as="output" tone="muted" className="font-mono text-sm">{open ? 'open' : 'closed'}</Text>
      {open && <Panel {...props} onClose={() => setOpen(false)} />}
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useOverlay',
  component: UseOverlayDemo,
  args: { isDismissable: true, shouldCloseOnBlur: false, isKeyboardDismissDisabled: false },
  tags: ['deprecated'],
  parameters: {
    docs: {
      description: {
        component:
          '**Deprecated.** React Aria\'s docs no longer document `useOverlay`; use [useModalOverlay](https://react-aria.adobe.com/Modal/useModalOverlay) for modals or [usePopover](https://react-aria.adobe.com/Popover/usePopover) for popovers, which call it for you. `useOverlay` closes an overlay on Escape, on an outside interaction and optionally on blur; only the top-most overlay closes at once. react-aria 3.54 still exports it.',
      },
    },
  },
});

export const Default = meta.story({});
