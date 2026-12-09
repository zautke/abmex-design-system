import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { Heading } from '../Heading/Heading';
import { Text } from '../Text/Text';
import { Sheet, SheetTrigger } from './Sheet';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sheet',
  component: Sheet,
  args: { position: 'bottom', preventDismissal: false, unstyled: false, onOpenChange: fn() },
  argTypes: { position: { control: 'inline-radio', options: ['bottom', 'top', 'left', 'right'] }, slotProps: { control: false }, snapPoints: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <SheetTrigger>
      <Button variant="outline">Open filters</Button>
      <Sheet {...args}>
        <Sheet.Content aria-label="Filters">
          <Heading slot="title" size="lg">Filters</Heading>
          <Text tone="muted">Swipe down, press Escape or choose Done to close.</Text>
          <Button slot="close">Done</Button>
        </Sheet.Content>
      </Sheet>
    </SheetTrigger>
  ),
});

export const Default = meta.story({});
export const FromRight = meta.story({ args: { position: 'right' } });
