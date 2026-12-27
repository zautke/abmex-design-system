import preview from '@abmex/storybook/preview';
import { SheetOverlay } from '../../contract/__tests__/parts/Sheet';
import { Button } from '../Button/Button';
import { Heading } from '../Heading/Heading';
import { Text } from '../Text/Text';
import { Sheet, SheetTrigger } from './Sheet';

// Sheet.Overlay is written around Sheet.Backdrop and Sheet and renders only while it is open; open it with the button.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sheet/SheetOverlay',
  component: SheetOverlay,
  args: { position: 'bottom', preventDismissal: false, unstyled: false },
  argTypes: {
    position: { control: 'inline-radio', options: ['bottom', 'top', 'left', 'right', 'start', 'end', 'center'] },
    isOpen: { control: false },
    defaultOpen: { control: false },
    snapPoints: { control: false },
    className: { control: false },
    style: { control: false },
    children: { control: false },
    render: { control: false },
  },
  render: (args) => (
    <SheetTrigger>
      <Button variant="outline">Open filters</Button>
      <Sheet.Overlay {...args}>
        <Sheet.Backdrop />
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
export const FromRight = meta.story({ args: { position: 'right' } });
