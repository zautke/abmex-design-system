import preview from '@abmex/storybook/preview';
import { useRef } from 'react';
import { useOverlayTriggerState } from 'react-stately/useOverlayTriggerState';
import { fn } from 'storybook/test';
import { Button } from '../../components/Button';
import { Text } from '../../components/Text';
import { useOverlayTrigger, type OverlayTriggerProps } from '.';

type UseOverlayTriggerDemoProps = Pick<OverlayTriggerProps, 'type'> & { defaultOpen?: boolean; onOpenChange?: (isOpen: boolean) => void };

/** Calls useOverlayTrigger and shows the ARIA attributes it puts on the trigger; the overlay gets the matching id. */
function UseOverlayTriggerDemo({ type = 'dialog', defaultOpen = false, onOpenChange }: UseOverlayTriggerDemoProps) {
  const state = useOverlayTriggerState({ defaultOpen, onOpenChange });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { triggerProps, overlayProps } = useOverlayTrigger({ type }, state, triggerRef);
  return (
    <div className="flex flex-col items-start gap-2">
      <Button {...triggerProps} ref={triggerRef}>{state.isOpen ? 'Close' : 'Open'} overlay</Button>
      <Text as="output" tone="muted" className="font-mono text-sm">
        aria-haspopup: {String(triggerProps['aria-haspopup'])}, aria-expanded: {String(triggerProps['aria-expanded'])}
      </Text>
      {state.isOpen && (
        <div {...overlayProps} role="group" aria-label="Overlay content" className="rounded-base border border-border bg-overlay px-4 py-2 text-fg shadow-overlay">
          The overlay content, labelled for the trigger by id.
        </div>
      )}
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useOverlayTrigger',
  component: UseOverlayTriggerDemo,
  args: { type: 'dialog', defaultOpen: false, onOpenChange: fn() },
  argTypes: { type: { control: 'inline-radio', options: ['dialog', 'menu', 'listbox', 'tree', 'grid'] } },
  parameters: {
    docs: {
      description: {
        component:
          '`useOverlayTrigger` wires a trigger to the overlay it opens: `aria-haspopup` for the overlay type, `aria-expanded`, `aria-controls` and the overlay id. React Aria has no page of its own for it; [usePopover](https://react-aria.adobe.com/Popover/usePopover) shows it in use.',
      },
    },
  },
});

export const Default = meta.story({});
