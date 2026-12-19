import preview from '@abmex/storybook/preview';
import { useRef, type RefObject } from 'react';
import { Overlay } from 'react-aria/Overlay';
import { Button } from '../../components/Button';
import { popoverVariants } from '../../components/Popover';
import { useOverlayPosition, type AriaPositionProps } from '.';

type UseOverlayPositionDemoProps = Pick<AriaPositionProps, 'placement' | 'offset' | 'crossOffset' | 'shouldFlip' | 'containerPadding' | 'isOpen'>;

function Positioned({ targetRef, ...props }: UseOverlayPositionDemoProps & { targetRef: RefObject<HTMLButtonElement | null> }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const { overlayProps, placement } = useOverlayPosition({ ...props, targetRef, overlayRef });
  return (
    <Overlay>
      <div {...overlayProps} ref={overlayRef} className={`${popoverVariants().root()} px-3 py-2 font-mono text-sm`}>
        placement: {placement ?? 'measuring'}
      </div>
    </Overlay>
  );
}

/** Calls useOverlayPosition to place an overlay next to a trigger; change placement and offsets in the controls. */
function UseOverlayPositionDemo({ isOpen = true, ...props }: UseOverlayPositionDemoProps) {
  const targetRef = useRef<HTMLButtonElement>(null);
  return (
    <div className="flex min-h-48 items-center justify-center">
      <Button ref={targetRef} variant="outline">Trigger</Button>
      {isOpen && <Positioned {...props} isOpen targetRef={targetRef} />}
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useOverlayPosition',
  component: UseOverlayPositionDemo,
  args: { isOpen: true, placement: 'bottom', offset: 8, crossOffset: 0, shouldFlip: true, containerPadding: 12 },
  argTypes: {
    placement: {
      control: 'select',
      options: ['bottom', 'bottom start', 'bottom end', 'top', 'top start', 'top end', 'start', 'start top', 'start bottom', 'end', 'end top', 'end bottom', 'left', 'right'],
    },
    offset: { control: { type: 'number', min: 0, max: 48 } },
    crossOffset: { control: { type: 'number', min: -48, max: 48 } },
    containerPadding: { control: { type: 'number', min: 0, max: 48 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          '`useOverlayPosition` positions an overlay (popover, menu, tooltip) against its trigger, flips it when it would leave the viewport, and updates on resize. Offsets are numbers in CSS pixels, as React Aria takes them. React Aria has no page of its own for it; [usePopover](https://react-aria.adobe.com/Popover/usePopover) uses it.',
      },
    },
  },
});

export const Default = meta.story({});
