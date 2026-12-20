import preview from '@abmex/storybook/preview';
import { SheetBackdrop } from '../../contract/__tests__/parts/Sheet';
import { Button } from '../Button/Button';
import { Heading } from '../Heading/Heading';
import { Text } from '../Text/Text';
import { Sheet, SheetTrigger } from './Sheet';

// Sheet.Backdrop renders only inside an open Sheet.Overlay; open it with the button.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sheet/SheetBackdrop',
  component: SheetBackdrop,
  argTypes: { swipeAnimationRange: { control: 'object' }, className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <SheetTrigger>
      <Button variant="outline">Open filters</Button>
      <Sheet.Overlay>
        <Sheet.Backdrop {...args} />
        <Sheet>
          <Sheet.Content aria-label="Filters">
            <Heading slot="title" size="lg">Filters</Heading>
            <Text tone="muted">Swipe down, press Escape or choose Done to close.</Text>
            <Button slot="close">Done</Button>
          </Sheet.Content>
        </Sheet>
      </Sheet.Overlay>
    </SheetTrigger>
  ),
});

export const Default = meta.story({});
/** `swipeAnimation`: the theme's `fade-in` keyframes follow the swipe, so the backdrop fades as the sheet is dragged away. */
export const SwipeAnimation = meta.story({ args: { swipeAnimation: 'fade-in', swipeAnimationRange: { start: 0, end: 1 } } });
